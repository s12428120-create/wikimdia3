package producer

import common.AppConfig
import com.typesafe.config.{
  ConfigFactory,
  ConfigParseOptions,
  ConfigRenderOptions,
  ConfigSyntax,
  ConfigValueFactory
}
import org.apache.kafka.clients.producer.ProducerRecord

import scala.io.Source
import scala.util.Using

object WikimediaReplay {

  def main(args: Array[String]): Unit = {

    val useCurrentTimestamp = args.contains("--current-time")

    val delayMs = 1000L

    val jsonOptions =
      ConfigParseOptions.defaults().setSyntax(ConfigSyntax.JSON)

    println("Starting Wikimedia Replay...")

    Using.resource(WikiKafkaProducer.create()) { producer =>

      Using.resource(
        Source.fromResource("sample-events.jsonl")
      ) { source =>

        var count = 0

        for (
          line <- source.getLines()
          if line.trim.nonEmpty
        ) {

          val event = ConfigFactory.parseString(line, jsonOptions)

          val message =
            if (useCurrentTimestamp) {
              event
                .withValue(
                  "timestamp",
                  ConfigValueFactory.fromAnyRef(
                    Long.box(System.currentTimeMillis() / 1000)
                  )
                )
                .root()
                .render(ConfigRenderOptions.concise())
            } else {
              event.root().render(ConfigRenderOptions.concise())
            }

          val record =
            new ProducerRecord[String, String](
              AppConfig.kafkaTopic,
              message
            )

          val metadata = producer.send(record).get()

          count += 1

          println(
            s"Replayed event $count | " +
            s"topic=${metadata.topic()} | " +
            s"partition=${metadata.partition()} | " +
            s"offset=${metadata.offset()}"
          )

          Thread.sleep(delayMs)
        }

        println(s"Replay completed. Total events: $count")
      }
    }
  }
}