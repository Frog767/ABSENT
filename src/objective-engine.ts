type ObjectiveFact = 'safehouse' | 'watch' | 'fuel' | 'workshop' | 'garden' |
    'irrigation' | 'storage' | 'annex' | 'fence' | 'shutter' | 'vehicle' |
    'resident' | 'hygiene' | 'kitchen';
interface FieldObjective {
  readonly id: string;
  readonly title: string;
  readonly fact: ObjectiveFact;
  readonly description: string;
}
type ObjectiveFacts = Readonly<Partial<Record<ObjectiveFact, boolean>>>;
type ObjectiveState = 'open' | 'ready' | 'completed';
const ABSENTObjectiveEngine = Object.freeze({
  state(task: FieldObjective, facts: ObjectiveFacts, done: readonly string[]): ObjectiveState {
    if (done.includes(task.id)) return 'completed';
    return facts[task.fact] === true ? 'ready' : 'open';
  },
  complete(task: FieldObjective, facts: ObjectiveFacts, done: readonly string[]): string[] {
    return this.state(task, facts, done) === 'ready' ? [...done, task.id] : [...done];
  },
  progress(tasks: readonly FieldObjective[], facts: ObjectiveFacts, done: readonly string[]): Record<ObjectiveState, number> {
    const counts = {open: 0, ready: 0, completed: 0};
    for (const task of tasks) counts[this.state(task, facts, done)]++;
    return counts;
  }
});
