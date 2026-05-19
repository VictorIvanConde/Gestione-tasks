export interface Task {

  // id univoco task
  id: number;

  // titolo task
  title: string;

  // descrizione task
  description: string;

  // stato completamento
  completed: boolean;
}


// task iniziali
export const INITIAL_TASKS: Task[] =
  Array.from({ length: 12 }, (_, i) => ({

    // id progressivo
    id: i + 1,

    // titolo task
    title: `Task ${i + 1}`,

    // descrizione task
    description: `Dettagli operativi per il task ${i + 1}`,

    // ogni 3 task è completata
    completed: i % 3 === 0
  }));


// simulazione fetch backend
export const fetchTasks = (
  page: number,
  limit: number,
  filter: 'all' | 'completed' | 'incomplete',
  simulateDelay: boolean = false
): Promise<{ tasks: Task[]; total: number }> => {

  return new Promise((resolve) => {

    // delay casuale tra 1 e 3 secondi
    const delay =
      simulateDelay
        ? Math.floor(Math.random() * 2001) + 1000
        : 0;

    setTimeout(() => {

      // recupero task salvate
      const saved = localStorage.getItem('tasks_data');

      // se non esistono uso quelle iniziali
      const allTasks: Task[] =
        saved
          ? JSON.parse(saved)
          : INITIAL_TASKS;


      // inizializzo localStorage
      if (!saved) {

        localStorage.setItem(
          'tasks_data',
          JSON.stringify(INITIAL_TASKS)
        );
      }


      // filtro task
      const filtered = allTasks.filter(task => {

        if (filter === 'completed') {
          return task.completed;
        }

        if (filter === 'incomplete') {
          return !task.completed;
        }

        return true;
      });


      // indice iniziale pagina
      const start = page * limit;

      // task paginate
      const paginated =
        filtered.slice(start, start + limit);


      // risposta simulata backend
      resolve({
        tasks: paginated,
        total: filtered.length
      });

    }, delay);
  });
};