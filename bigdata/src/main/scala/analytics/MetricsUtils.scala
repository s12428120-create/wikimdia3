
package analytics

object MetricsUtils {

  def getUsedHeapMemoryMB(): Double = {
    val runtime = Runtime.getRuntime

    (runtime.totalMemory() - runtime.freeMemory()).toDouble /
      (1024.0 * 1024.0)
  }

  def median(values: Seq[Double]): Double = {

    val sorted = values.sorted

    if (sorted.isEmpty) {
      0.0
    } else if (sorted.size % 2 == 1) {
      sorted(sorted.size / 2)
    } else {
      (sorted(sorted.size / 2 - 1) +
        sorted(sorted.size / 2)) / 2.0
    }
  }

  def medianPeakMemory(
    values: Seq[Option[Double]]
  ): Option[Double] = {

    val available = values.flatten

    if (available.isEmpty) None
    else Some(median(available))
  }

  def printPeakMemory(
    label: String,
    memory: Option[Double]
  ): Unit = {

    memory match {
      case Some(value) =>
        println(
          s"$label: ${BigDecimal(value).setScale(2, BigDecimal.RoundingMode.HALF_UP)} MB"
        )

      case None =>
        println(s"$label: Not available")
    }
  }
}
