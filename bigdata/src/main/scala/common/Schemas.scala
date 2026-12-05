package common

import org.apache.spark.sql.types._

object Schemas {

  val wikipediaEditSchema = StructType(Seq(
    StructField("id", LongType, true),
    StructField("wiki", StringType, true),
    StructField("title", StringType, true),
    StructField("user", StringType, true),
    StructField("bot", BooleanType, true),
    StructField("type", StringType, true),
    StructField("timestamp", LongType, true)
  ))
}