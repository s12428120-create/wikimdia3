
package analytics

import org.apache.spark.sql.SparkSession
import org.apache.spark.sql.functions._

object HllAnalysis {

  def main(args: Array[String]): Unit = {

    val spark = SparkSession.builder()
      .appName("HyperLogLog Analysis")
      .master("local[2]")
      .getOrCreate()

    spark.sparkContext.setLogLevel("WARN")

    import spark.implicits._

    val data = spark.range(10000)
      .select(($"id" % 5000).as("user"))
      .cache()

    val datasetSize = data.count()

    val exactStart = System.nanoTime()

    val exactCount = data
      .agg(countDistinct("user"))
      .first()
      .getLong(0)

    val exactEnd = System.nanoTime()

    val exactTime = (exactEnd - exactStart) / 1000000.0

    val approxStart = System.nanoTime()

    val approximateCount = data
      .agg(approx_count_distinct("user", 0.05))
      .first()
      .getLong(0)

    val approxEnd = System.nanoTime()

    val approxTime = (approxEnd - approxStart) / 1000000.0

    val error = math.abs(exactCount - approximateCount)

    val errorPercentage =
      if (exactCount == 0) 0.0
      else error.toDouble / exactCount * 100

    println(s"Dataset Size: $datasetSize")
    println(s"Exact Unique Editors: $exactCount")
    println(s"Approximate Unique Editors: $approximateCount")
    println(s"Estimation Error: $error")
    println(s"Estimation Error Percentage: $errorPercentage%")

    println(s"Exact Execution Time: $exactTime%.2f ms")
    println(s"Approximate Execution Time: $approxTime%.2f ms")

    data.unpersist()

    spark.stop()
  }
}
