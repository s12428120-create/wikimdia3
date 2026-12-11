
package analytics

object ExperimentModels {

  case class RunMetrics(
    exactCount: Long,
    approximateCount: Long,
    exactTime: Double,
    approximateTime: Double,
    exactMemoryBefore: Double,
    exactMemoryAfter: Double,
    exactMemoryDelta: Double,
    approximateMemoryBefore: Double,
    approximateMemoryAfter: Double,
    approximateMemoryDelta: Double,
    exactPeakMemory: Option[Double],
    approximatePeakMemory: Option[Double]
  )

  case class ExperimentSummary(
    size: Int,
    humanEdits: Long,
    botEdits: Long,
    exactCount: Long,
    approximateCount: Long,
    error: Long,
    errorPercentage: Double,
    exactTime: Double,
    approximateTime: Double,
    exactMemoryDelta: Double,
    approximateMemoryDelta: Double,
    exactPeakMemory: Option[Double],
    approximatePeakMemory: Option[Double]
  )
}
