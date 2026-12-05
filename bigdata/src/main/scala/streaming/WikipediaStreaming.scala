package streaming

import common.{AppConfig, Schemas}
import org.apache.spark.sql.SparkSession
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
      .option("kafka.bootstrap.servers", AppConfig.kafkaBootstrapServers)
      .option("subscribe", AppConfig.kafkaTopic)
      .option("startingOffsets", "latest")
      .load()

    val rawDF = kafkaDF
      .selectExpr("CAST(value AS STRING) AS json")

    val parsedDF = rawDF.select(
      from_json(
        col("json"),
        Schemas.wikipediaEditSchema
      ).alias("data")
    ).select("data.*")

    val cleanedDF = DataCleaning.clean(parsedDF)

    val windowedDF = EditStatistics.aggregate(cleanedDF)

    val query = windowedDF.writeStream
      .format("console")
      .outputMode("update")
      .option("truncate", "false")
      .start()

    query.awaitTermination()
  }
}