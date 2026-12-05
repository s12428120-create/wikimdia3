package streaming

import org.apache.spark.sql.DataFrame
import org.apache.spark.sql.functions._

object DataCleaning {

  def clean(df: DataFrame): DataFrame = {

    df.na.drop(Seq(
        "id", "wiki", "title", "user",
        "bot", "type", "timestamp"
      ))
    
      .withColumn("title", trim(col("title")))
      .withColumn("user", trim(col("user")))
      .withColumn("wiki", trim(col("wiki")))

      .filter(col("title") =!= "")
      .filter(col("user") =!= "")
      .filter(col("wiki") =!= "")

      .filter(col("type") === "edit")

      .filter(col("timestamp") > 0)

      .withColumn("eventTime",
        timestamp_seconds(col("timestamp")))
  }
}