package batch

import common.AppConfig
import org.apache.spark.sql.SparkSession

object BatchAnalysis {

  def main(args: Array[String]): Unit = {

    val spark = SparkSession.builder()
      .appName("WikipediaBatchAnalysis")
      .master(AppConfig.sparkMaster)
      .config("spark.sql.session.timeZone", "UTC")
      .getOrCreate()

    spark.sparkContext.setLogLevel(AppConfig.sparkLogLevel)

    val editsDF = spark.read
      .format("mongodb")
      .option("connection.uri", AppConfig.mongoUri)
      .option("database", AppConfig.mongoDatabase)
      .option("collection", AppConfig.editsCollection)
      .load()

    editsDF.createOrReplaceTempView("edits")

    println("===== TOP 10 EDITED PAGES =====")

    spark.sql("""
      SELECT wiki, title, COUNT(*) AS totalEdits
      FROM edits
      GROUP BY wiki, title
      ORDER BY totalEdits DESC, wiki, title
      LIMIT 10
    """).show(10, false)

    println("===== MOST ACTIVE WIKIS =====")

    spark.sql("""
      SELECT wiki, COUNT(*) AS totalEdits
      FROM edits
      GROUP BY wiki
      ORDER BY totalEdits DESC, wiki
    """).show(20, false)

    println("===== HUMAN VS BOT EDITS =====")

    spark.sql("""
      SELECT
        CASE
          WHEN bot = true THEN 'Bot'
          ELSE 'Human'
        END AS editorType,
        COUNT(*) AS totalEdits,
        ROUND(
          COUNT(*) * 100.0 /
          SUM(COUNT(*)) OVER (),
          2
        ) AS percentage
      FROM edits
      GROUP BY bot
    """).show(false)

    println("===== HOURLY EDIT ACTIVITY =====")

    spark.sql("""
      SELECT
        DATE_TRUNC('hour', eventTime) AS editHour,
        COUNT(*) AS totalEdits
      FROM edits
      GROUP BY DATE_TRUNC('hour', eventTime)
      ORDER BY editHour
    """).show(100, false)

    spark.stop()
  }
}