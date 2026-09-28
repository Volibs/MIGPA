import { Text } from "react-native";
import { useStore } from "../../store/store";
import { Card, Eyebrow, Screen } from "../../ui/kit";
import { TaskRow } from "../../ui/parts";
import { useColors } from "../../ui/theme";

export default function Tasks() {
  const { s } = useStore();
  const c = useColors();
  const open = s.tasks.filter(t => !t.done).sort((a, b) => a.due.localeCompare(b.due)), done = s.tasks.filter(t => t.done);
  return (
    <Screen title="Tasks" subtitle={`${open.length} open · assignments and quizzes arrive from Moodle automatically`}>
      <Card flush>{open.length ? open.map((t, i) => <TaskRow key={t.id} t={t} last={i === open.length - 1} />) : <Text style={{ color: c.muted, padding: 16, textAlign: "center" }}>{"You're all caught up."}</Text>}</Card>
      {done.length ? <><Eyebrow>Done</Eyebrow><Card flush>{done.map((t, i) => <TaskRow key={t.id} t={t} last={i === done.length - 1} />)}</Card></> : null}
    </Screen>
  );
}
