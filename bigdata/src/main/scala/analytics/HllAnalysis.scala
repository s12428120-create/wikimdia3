
package analytics

import common.Schemas
import streaming.DataCleaning
import org.apache.spark.sql.SparkSession
import org.apache.spark.sql.functions._
import scala.collection.mutable
import ExperimentModels._
import MetricsUtils._

object HllAnalysis {

  def main(args: Array[String]): Unit = {

    val spark = SparkSession.builder()
      .appName("HyperLogLog Analysis")
      .master("local[2]")
      .getOrCreate()

    spark.sparkContext.setLogLevel("WARN")

    val memoryListener = new MemoryListener()

    spark.sparkContext.addSparkListener(memoryListener)

    val parsedDF = spark.read
      .schema(Schemas.wikipediaEditSchema)
      .json("../events.jsonl")

    val cleanedData =
      DataCleaning.clean(parsedDF).cache()

    val totalDatasetSize =
      cleanedData.count().toInt

    val sizes =
      Seq(10000, 25000, 50000, totalDatasetSize)
        .distinct
        .filter(_ <= totalDatasetSize)

    val summaries =
      mutable.ArrayBuffer.empty[ExperimentSummary]

    for (size <- sizes) {

      val experimentData = cleanedData
        .orderBy(
          xxhash64(
            col("timestamp"),
            col("wiki"),
            col("title"),
            col("user"),
            col("bot")
          ),
          col("timestamp"),
          col("wiki"),
          col("title"),
          col("user")
        )
        .limit(size)
        .select("user", "bot")
        .cache()

      val summary = HllExperimentRunner.runExperiment(
        spark,
        experimentData,
        size,
        memoryListener
      )

      summaries += summary
      HllMongoRepository.saveResult(spark, summary)
      experimentData.unpersist()
    }

    println("\n========== FINAL COMPARISON ==========")

    println(
      "Size | Exact | Approximate | Error % | Exact Time | Approximate Time"
    )

    summaries.foreach { result =>
      println(
        s"${result.size} | " +
        s"${result.exactCount} | " +
        s"${result.approximateCount} | " +
        s"${BigDecimal(result.errorPercentage).setScale(2, BigDecimal.RoundingMode.HALF_UP)}% | " +
        s"${BigDecimal(result.exactTime).setScale(2, BigDecimal.RoundingMode.HALF_UP)} ms | " +
        s"${BigDecimal(result.approximateTime).setScale(2, BigDecimal.RoundingMode.HALF_UP)} ms"
      )
    }

    println("\n========== MEMORY COMPARISON ==========")

    println(
      "Size | Exact JVM Delta | Approximate JVM Delta"
    )

    summaries.foreach { result =>
      println(
        s"${result.size} | " +
        s"${BigDecimal(result.exactMemoryDelta).setScale(2, BigDecimal.RoundingMode.HALF_UP)} MB | " +
        s"${BigDecimal(result.approximateMemoryDelta).setScale(2, BigDecimal.RoundingMode.HALF_UP)} MB"
      )
    }

    cleanedData.unpersist()

    spark.stop()
  }
}
