package common

import com.typesafe.config.ConfigFactory

object AppConfig {

  private val config = ConfigFactory.load()

  val kafkaBootstrapServers = config.getString("kafka.bootstrapServers")
  val kafkaTopic = config.getString("kafka.topic")

  val mongoUri =
  sys.env.get("MONGODB_URI")
    .filter(_.startsWith("mongodb+srv://"))
    .getOrElse(throw new IllegalStateException("Atlas URI is missing"))
    println(s"MongoDB Target: ${if (mongoUri.startsWith("mongodb+srv://")) "Atlas" else "Local"}")
  val mongoDatabase = config.getString("mongodb.database")

  val editsCollection = config.getString("mongodb.collections.edits")
  val statsCollection = config.getString("mongodb.collections.stats")
  val alertsCollection = config.getString("mongodb.collections.alerts")
  val hllCollection = config.getString("mongodb.collections.hll")

  val sparkAppName = config.getString("spark.appName")
  val sparkMaster = config.getString("spark.master")
  val sparkLogLevel = config.getString("spark.logLevel")

  val windowDuration = config.getString("streaming.windowDuration")
  val watermarkDuration = config.getString("streaming.watermarkDuration")
  val checkpointLocation = config.getString("streaming.checkpointLocation")

  val wikimediaStreamUrl = config.getString("wikimedia.streamUrl")
val pagesCollection =
  config.getString("mongodb.collections.pages")
  val hllRelativeSD = config.getDouble("hll.relativeSD")
  val spikeHistorySize = config.getInt("spike.historySize")
  val spikeMultiplier = config.getDouble("spike.multiplier")
}