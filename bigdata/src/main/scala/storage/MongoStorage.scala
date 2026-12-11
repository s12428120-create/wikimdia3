package storage

import common.AppConfig
import org.apache.spark.sql.DataFrame
import org.apache.spark.sql.functions._

object MongoStorage {

  private def save(
    df: DataFrame,
    collection: String,
    keys: Seq[String]
  ): Unit = {

    val document = df.withColumn(
      "_id",
      sha2(
        to_json(struct(keys.map(col): _*)),
        256
      )
    )

    document.write
      .format("mongodb")
      .mode("append")
      .option("connection.uri", AppConfig.mongoUri)
      .option("database", AppConfig.mongoDatabase)
      .option("collection", collection)
      .option("idFieldList", "_id")
      .option("operationType", "replace")
      .option("upsertDocument", "true")
      .save()
  }

  def saveEdits(df: DataFrame): Unit = {
    save(
      df,
      AppConfig.editsCollection,
      Seq("topic", "partition", "offset")
    )
  }

  def saveStatistics(df: DataFrame): Unit = {
    save(
      df,
      AppConfig.statsCollection,
      Seq("wiki", "windowStart", "windowEnd")
    )
  }

  def savePageStatistics(df: DataFrame): Unit = {
    save(
      df,
      AppConfig.pagesCollection,
      Seq("wiki", "title", "windowStart", "windowEnd")
    )
  }

  def saveAlerts(df: DataFrame): Unit = {
    save(
      df,
      AppConfig.alertsCollection,
      Seq("wiki", "windowStart", "windowEnd")
    )
  }
}