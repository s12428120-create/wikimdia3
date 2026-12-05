package producer

import common.AppConfig
import java.util.Properties
import org.apache.kafka.clients.producer.{KafkaProducer, ProducerConfig}
import org.apache.kafka.common.serialization.StringSerializer

object WikiKafkaProducer {

  def create(): KafkaProducer[String, String] = {
    val settings = new Properties()

    settings.setProperty(
      ProducerConfig.BOOTSTRAP_SERVERS_CONFIG,
      AppConfig.kafkaBootstrapServers
    )

    settings.setProperty(
      ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG,
      classOf[StringSerializer].getName
    )

    settings.setProperty(
      ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG,
      classOf[StringSerializer].getName
    )

    new KafkaProducer[String, String](settings)
  }
}