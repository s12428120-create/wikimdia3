package streaming

import common.AppConfig
import org.apache.spark.sql.DataFrame
import org.apache.spark.sql.functions._

object PageStatistics {

  def aggregate(df: DataFrame): DataFrame = {

    df.withWatermark(
        "eventTime",
        AppConfig.watermarkDuration
      )
      .groupBy(
        window(col("eventTime"), AppConfig.windowDuration),
        col("wiki"),
        col("title")
      )
      .agg(
        count("*").alias("totalEdits")
      )
      .select(
        col("window.start").alias("windowStart"),
        col("window.end").alias("windowEnd"),
        col("wiki"),
        col("title"),
        col("totalEdits")
      )
  }
}