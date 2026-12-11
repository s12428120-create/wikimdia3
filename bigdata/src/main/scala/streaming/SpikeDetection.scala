package streaming

import common.AppConfig
import storage.MongoStorage
import org.apache.spark.sql.DataFrame

import scala.collection.mutable

object SpikeDetection {

  private val history =
    mutable.Map.empty[String, mutable.Queue[Long]]

  def detect(df: DataFrame): Unit = {

    val spark = df.sparkSession
    import spark.implicits._

    val rows = df.orderBy("windowStart", "wiki").collect()

    rows.foreach { row =>

      val wiki = row.getAs[String]("wiki")
      val totalEdits = row.getAs[Long]("totalEdits")

      val windowStart =
        row.getAs[java.sql.Timestamp]("windowStart")

      val windowEnd =
        row.getAs[java.sql.Timestamp]("windowEnd")

      val previousEdits = history.getOrElseUpdate(
        wiki,
        mutable.Queue.empty[Long]
      )

      if (previousEdits.size == AppConfig.spikeHistorySize) {

        val average =
          previousEdits.sum.toDouble / previousEdits.size

        val threshold =
          average * AppConfig.spikeMultiplier

        if (average > 0 && totalEdits > threshold) {

          println("========== SPIKE DETECTED ==========")
          println(s"Wiki: $wiki")
          println(s"Window Start: ${windowStart.toInstant}")
          println(s"Window End: ${windowEnd.toInstant}")
          println(s"Total Edits: $totalEdits")
          println(s"Average Edits: $average")
          println(s"Threshold: $threshold")
          println("====================================")

          val alertDF = Seq(
            (
              wiki,
              windowStart,
              windowEnd,
              totalEdits,
              average,
              threshold
            )
          ).toDF(
            "wiki",
            "windowStart",
            "windowEnd",
            "totalEdits",
            "averageEdits",
            "threshold"
          )

          MongoStorage.saveAlerts(alertDF)
        }
      }

      previousEdits.enqueue(totalEdits)

      if (previousEdits.size > AppConfig.spikeHistorySize) {
        previousEdits.dequeue()
      }
    }
  }
}