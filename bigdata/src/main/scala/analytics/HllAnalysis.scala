
package analytics

import common.AppConfig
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

    val cleanedData = spark.read
      .format("mongodb")
      .option("connection.uri", AppConfig.mongoUri)
      .option("database", "wikipedia_monitor")
      .option("collection", "edits")
      .load()
      .select("timestamp", "wiki", "title", "user", "bot")
      .filter(col("user").isNotNull)
      .filter(length(trim(col("user"))) > 0)
      .filter(col("bot").isNotNull)
      .cache()

    val totalDatasetSize = cleanedData.count().toInt

    println(s"Available Atlas Records: $totalDatasetSize")

    require(totalDatasetSize > 0, "No valid data available")

    val sizes =
      if (args.nonEmpty) {
        args.toSeq
          .flatMap(_.split(","))
          .map(_.trim.toInt)
          .distinct
      } else {
        Seq(10000, 25000, 50000, 100000, totalDatasetSize)
          .distinct
          .filter(_ <= totalDatasetSize)
      }

    require(
      sizes.forall(size => size > 0 && size <= totalDatasetSize),
      s"Dataset size must be between 1 and $totalDatasetSize"
    )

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
