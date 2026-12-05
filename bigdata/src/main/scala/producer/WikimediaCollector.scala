
package producer

import common.AppConfig
import com.typesafe.config.{
  ConfigException,
  ConfigFactory,
  ConfigParseOptions,
  ConfigRenderOptions,
  ConfigSyntax,
  ConfigValueFactory
}
import org.apache.kafka.clients.producer.ProducerRecord

import java.net.{HttpURLConnection, URI}
import scala.io.Source
import scala.util.Using

object WikimediaCollector {

  private val jsonOptions =
    ConfigParseOptions.defaults().setSyntax(ConfigSyntax.JSON)

  private def buildMessage(json: String): Option[String] = {
    try {
      val event = ConfigFactory.parseString(json, jsonOptions)

      val selected = ConfigFactory.empty()
        .withValue("title", ConfigValueFactory.fromAnyRef(event.getString("title")))
        .withValue("user", ConfigValueFactory.fromAnyRef(event.getString("user")))
        .withValue("wiki", ConfigValueFactory.fromAnyRef(event.getString("wiki")))
        .withValue("bot", ConfigValueFactory.fromAnyRef(Boolean.box(event.getBoolean("bot"))))
        .withValue("type", ConfigValueFactory.fromAnyRef(event.getString("type")))
        .withValue("timestamp", ConfigValueFactory.fromAnyRef(Long.box(event.getLong("timestamp"))))

      Some(selected.root().render(ConfigRenderOptions.concise()))

    } catch {
      case error: ConfigException =>
        System.err.println(s"Skipping invalid event: ${error.getMessage}")
        None
    }
  }

  def main(args: Array[String]): Unit = {

    val url = URI.create(AppConfig.wikimediaStreamUrl).toURL

    val connection =
      url.openConnection().asInstanceOf[HttpURLConnection]

    connection.setConnectTimeout(15000)
    connection.setReadTimeout(60000)

    connection.setRequestProperty(
      "Accept",
      "text/event-stream"
    )

    connection.setRequestProperty(
      "User-Agent",
      "WikipediaMonitor/1.0 (https://github.com/s12428120-create/wikimdia3)"
    )

    try {

      val status = connection.getResponseCode

      if (status != 200) {
        throw new IllegalStateException(
          s"Wikimedia returned HTTP $status"
        )
      }

      println("Connected to Wikimedia. Waiting for events...")

      Using.resource(WikiKafkaProducer.create()) { producer =>

        Using.resource(
          Source.fromInputStream(
            connection.getInputStream,
            "UTF-8"
          )
        ) { source =>

          for (
            line <- source.getLines()
            if line.startsWith("data:")
          ) {

            val json = line.stripPrefix("data:").trim

            buildMessage(json).foreach { message =>

              val record =
                new ProducerRecord[String, String](
                  AppConfig.kafkaTopic,
                  message
                )

              val metadata = producer.send(record).get()

              println(
                s"Sent to ${metadata.topic()} | " +
                s"partition=${metadata.partition()} | " +
                s"offset=${metadata.offset()}"
              )
            }
          }
        }
      }

    } finally {
      connection.disconnect()
    }
  }
}
