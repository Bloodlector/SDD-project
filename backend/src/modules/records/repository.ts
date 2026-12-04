import { getProducer, KAFKA_TOPIC } from "../../lib/kafka.js";
import { ServiceUnavailableError } from "../../lib/errors.js";
import type { RecordDto } from "./service.js";

export async function publishRecord(record: RecordDto): Promise<void> {
  console.log("[publish] sending record:", JSON.stringify(record));
  try {
    const producer = await getProducer();
    await producer.send({
      topic: KAFKA_TOPIC,
      messages: [{ key: record.id, value: JSON.stringify(record) }],
    });
    console.log("[publish] record sent to Kafka");
  } catch (err) {
    console.error("[publish] failed to send to Kafka:", err);
    throw new ServiceUnavailableError("Не удалось подключиться к Kafka");
  }
}
