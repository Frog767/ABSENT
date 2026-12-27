"use strict";
const ABSENTObjectiveEngine = Object.freeze({
    state(task, facts, done) {
        if (done.includes(task.id))
            return 'completed';
        return facts[task.fact] === true ? 'ready' : 'open';
    },
    complete(task, facts, done) {
        return this.state(task, facts, done) === 'ready' ? [...done, task.id] : [...done];
    },
    progress(tasks, facts, done) {
        const counts = { open: 0, ready: 0, completed: 0 };
        for (const task of tasks)
            counts[this.state(task, facts, done)]++;
        return counts;
    }
});
