package streaming

import common.{AppConfig, Schemas}
import storage.MongoStorage
import org.apache.spark.sql.{DataFrame, SparkSession}
import org.apache.spark.sql.functions._

object WikipediaStreaming {

  def main(args: Array[String]): Unit = {

    val spark = SparkSession.builder()
      .appName(AppConfig.sparkAppName)
      .master(AppConfig.sparkMaster)
      .config("spark.sql.session.timeZone", "UTC")
      .config("spark.sql.shuffle.partitions", "4")
      .getOrCreate()

    spark.sparkContext.setLogLevel(AppConfig.sparkLogLevel)

    val kafkaDF = spark.readStream
      .format("kafka")
      .option("kafka.bootstrap.servers",
        AppConfig.kafkaBootstrapServers)
      .option("subscribe", AppConfig.kafkaTopic)
      .option("startingOffsets", "latest")
      .load()

    val rawDF = kafkaDF.selectExpr(
      "CAST(value AS STRING) AS json",
      "topic",
      "partition",
      "offset"
    )

    val parsedDF = rawDF.select(
      from_json(
        col("json"),
        Schemas.wikipediaEditSchema
      ).alias("data"),
      col("topic"),
      col("partition"),
      col("offset")
    ).select(
      "data.*",
      "topic",
      "partition",
      "offset"
    )

    val cleanedDF = DataCleaning.clean(parsedDF)

    val windowedDF = EditStatistics.aggregate(cleanedDF)

    val pageStatsDF = PageStatistics.aggregate(cleanedDF)

    val editsQuery = cleanedDF.writeStream
      .queryName("CleanedEdits")
      .outputMode("append")
      .option(
        "checkpointLocation",
        s"${AppConfig.checkpointLocation}/edits"
      )
      .foreachBatch { (batchDF: DataFrame, batchId: Long) =>

        MongoStorage.saveEdits(batchDF)

        println(s"Cleaned Edits - Batch: $batchId")
      }
      .start()

    val query = windowedDF.writeStream
      .queryName("EditStatistics")
      .outputMode("append")
      .option(
        "checkpointLocation",
        s"${AppConfig.checkpointLocation}/statistics"
      )
      .foreachBatch { (batchDF: DataFrame, batchId: Long) =>

        batchDF.persist()

        try {
          println(s"Edit Statistics - Batch: $batchId")

          batchDF.show(20, false)

          MongoStorage.saveStatistics(batchDF)

          SpikeDetection.detect(batchDF)

        } finally {
          batchDF.unpersist()
        }
      }
      .start()

    val pageQuery = pageStatsDF.writeStream
      .queryName("PageStatistics")
      .outputMode("append")
      .option(
        "checkpointLocation",
        s"${AppConfig.checkpointLocation}/pages"
      )
      .foreachBatch { (batchDF: DataFrame, batchId: Long) =>

        batchDF.persist()

        try {
          println(s"Page Statistics - Batch: $batchId")

          batchDF.show(20, false)

          MongoStorage.savePageStatistics(batchDF)

        } finally {
          batchDF.unpersist()
        }
      }
      .start()

    spark.streams.awaitAnyTermination()
  }
}