package streaming

import common.AppConfig
import org.apache.spark.sql.DataFrame
import org.apache.spark.sql.functions._

object EditStatistics {

  def aggregate(df: DataFrame): DataFrame = {

    df.withWatermark(
        "eventTime",
        AppConfig.watermarkDuration
      )
      .groupBy(
        window(col("eventTime"), AppConfig.windowDuration),
        col("wiki")
      )
      .agg(
        count("*").alias("totalEdits"),
        sum(when(col("bot") === false, 1).otherwise(0))
          .alias("humanEdits"),
        sum(when(col("bot") === true, 1).otherwise(0))
          .alias("botEdits")
      )
      .select(
        col("window.start").alias("windowStart"),
        col("window.end").alias("windowEnd"),
        col("wiki"),
        col("totalEdits"),
        col("humanEdits"),
        col("botEdits")
      )
  }
}