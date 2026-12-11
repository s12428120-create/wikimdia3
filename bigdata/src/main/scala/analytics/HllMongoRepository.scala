
package analytics

import common.AppConfig
import org.apache.spark.sql.SparkSession
import org.apache.spark.sql.functions.{current_timestamp, lit}
import ExperimentModels.ExperimentSummary

object HllMongoRepository {

  def saveResult(
    spark: SparkSession,
    result: ExperimentSummary
  ): Unit = {

    import spark.implicits._

    val document = Seq(result)
      .toDF()
      .withColumn(
        "experimentId",
        lit(java.util.UUID.randomUUID().toString)
      )
      .withColumn(
        "measuredAt",
        current_timestamp()
      )

    document.write
      .format("mongodb")
      .mode("append")
      .option("connection.uri", AppConfig.mongoUri)
      .option("database", AppConfig.mongoDatabase)
      .option("collection", AppConfig.hllCollection)
      .save()
  }
}
