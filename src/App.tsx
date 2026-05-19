import React, { useState, useEffect, useMemo, useRef } from 'react';
import { type Task, fetchTasks, INITIAL_TASKS } from './taskService';


// componente figlio: TaskRow

interface TaskRowProps {
  task: Task;
  selectedId: number | null;
  onSelect: (id: number) => void;
  onToggleComplete: (id: number, e: React.MouseEvent) => void;
}

const TaskRow: React.FC<TaskRowProps> = ({
  task,
  selectedId,
  onSelect,
  onToggleComplete
}) => {

  // controllo se la task è selezionata
  const isSelected = task.id === selectedId;

  return (
    <div
      onClick={() => onSelect(task.id)}
      style={{
        padding: '8px',
        cursor: 'pointer',
        background: isSelected ? '#e0e0e0' : 'transparent',
        borderBottom: '1px solid #ccc'
      }}
    >
      {/* pallina stato completamento */}
      <span
        onClick={(e) => onToggleComplete(task.id, e)}
        style={{
          display: 'inline-block',
          width: '12px',
          height: '12px',
          borderRadius: '50%',
          backgroundColor: task.completed ? 'green' : 'red',
          marginRight: '8px',
          cursor: 'pointer'
        }}
      />

      {/* titolo task */}
      {task.title}
    </div>
  );
};


// componente paginazione

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange
}) => {

  return (
    <div
      style={{
        marginTop: '12px',
        display: 'flex',
        gap: '8px',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      {/* bottone pagina precedente */}
      <button
        disabled={currentPage === 0}
        onClick={() => onPageChange(currentPage - 1)}
      >
        ← Indietro
      </button>

      {/* numero pagina */}
      <span>
        Pagina {currentPage + 1} di {totalPages}
      </span>

      {/* bottone pagina successiva */}
      <button
        disabled={currentPage >= totalPages - 1}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Avanti →
      </button>
    </div>
  );
};


// componente intermedio: TaskList

interface TaskListProps {
  tasks: Task[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onToggleComplete: (id: number, e: React.MouseEvent) => void;
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  selectedId,
  onSelect,
  currentPage,
  totalPages,
  onPageChange,
  onToggleComplete
}) => {

  return (
    <div>

      {/* render lista task */}
      {tasks.map(task => (
        <TaskRow
          key={task.id}
          task={task}
          selectedId={selectedId}
          onSelect={onSelect}
          onToggleComplete={onToggleComplete}
        />
      ))}

      {/* paginazione */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </div>
  );
};


// componente principale: App

const App: React.FC = () => {

  // stato filtro
  const [filter, setFilter] =
    useState<'all' | 'completed' | 'incomplete'>('all');

  // stato task selezionata
  const [selectedId, setSelectedId] =
    useState<number | null>(null);

  // stato paginazione
  const [currentPage, setCurrentPage] = useState(0);

  // numero elementi per pagina
  const [itemsPerPage, setItemsPerPage] =
    useState<number>(5);

  // stato task
  const [tasks, setTasks] = useState<Task[]>([]);

  // numero totale task
  const [totalTasks, setTotalTasks] = useState(0);

  // stato caricamento
  const [loading, setLoading] = useState(true);

  // stato errore
  const [error, setError] = useState<string | null>(null);

  // ref per capire se è il primo caricamento
  const isFirstLoadRef = useRef(true);


  // recupero task
  useEffect(() => {

    let ignore = false;

    // reset errore
    setError(null);

    // controllo primo caricamento
    const isFirst = isFirstLoadRef.current;

    fetchTasks(currentPage, itemsPerPage, filter, isFirst)

      .then(response => {

        if (!ignore) {

          // aggiorno task
          setTasks(response.tasks);

          // aggiorno totale task
          setTotalTasks(response.total);

          // fine caricamento
          setLoading(false);

          // disattivo primo caricamento
          isFirstLoadRef.current = false;
        }
      })

      .catch(err => {

        if (!ignore) {

          // aggiorno errore
          setError(err.message || 'Si è verificato un errore');

          // fine caricamento
          setLoading(false);
        }
      });

    // cleanup effect
    return () => {
      ignore = true;
    };

  }, [currentPage, itemsPerPage, filter]);


  // reset pagina quando cambia filtro
  useEffect(() => {
    setCurrentPage(0);
  }, [filter, itemsPerPage]);


  // calcolo totale pagine
  const totalPages =
    Math.max(1, Math.ceil(totalTasks / itemsPerPage));


  // selezione task
  const handleSelect = (id: number) => {
    setSelectedId(id);
  };


  // cambio stato completamento task
  const handleToggleComplete = (
    id: number,
    e: React.MouseEvent
  ) => {

    // evita il click sulla riga
    e.stopPropagation();

    // aggiornamento locale immediato
    setTasks(prev =>
      prev.map(t =>
        t.id === id
          ? { ...t, completed: !t.completed }
          : t
      )
    );

    // salvataggio localStorage
    try {

      const saved = localStorage.getItem('tasks_data');

      const allTasks: Task[] =
        saved ? JSON.parse(saved) : INITIAL_TASKS;

      // aggiorno task salvate
      const updated = allTasks.map(t =>
        t.id === id
          ? { ...t, completed: !t.completed }
          : t
      );

      localStorage.setItem(
        'tasks_data',
        JSON.stringify(updated)
      );

    } catch (err) {

      console.error(
        'Errore durante il salvataggio in locale:',
        err
      );
    }
  };


  // task selezionata
  const selectedTask = useMemo(() => {

    // se non esiste selezione
    if (selectedId === null) {
      return undefined;
    }

    try {

      const saved = localStorage.getItem('tasks_data');

      const allTasks: Task[] =
        saved ? JSON.parse(saved) : INITIAL_TASKS;

      // cerco task selezionata
      return allTasks.find(t => t.id === selectedId);

    } catch {

      return undefined;
    }

  }, [selectedId, tasks]);


  // render
  return (

    <div
      style={{
        fontFamily: 'system-ui, sans-serif',
        maxWidth: '400px',
        margin: '20px auto'
      }}
    >

      <h3> Gestione Task </h3>

      {/* filtri e task per pagina */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          marginBottom: '12px'
        }}
      >

        {/* select filtro */}
        <label>
          Filtro:{' '}

          <select
            value={filter}
            onChange={e => setFilter(e.target.value as any)}
          >
            <option value="all">Tutte</option>
            <option value="completed">Completate</option>
            <option value="incomplete">Non completate</option>
          </select>
        </label>


        {/* select task per pagina */}
        <label>
          Per pagina:{' '}

          <select
            value={itemsPerPage}
            onChange={e => {
              setItemsPerPage(Number(e.target.value));
            }}
          >
            <option value={2}>2</option>
            <option value={5}>5</option>
            <option value={10}>10</option>
          </select>
        </label>
      </div>

      <hr style={{ margin: '12px 0' }} />


      {/* stato caricamento */}
      {loading ? (

        <div
          style={{
            padding: '20px',
            textAlign: 'center',
            background: '#f9f9f9',
            borderBottom: '1px solid #ccc'
          }}
        >
          Caricamento in corso...
        </div>

      ) : error ? (

        // stato errore
        <div
          style={{
            padding: '20px',
            textAlign: 'center',
            color: 'red',
            background: '#fff0f0',
            borderBottom: '1px solid #ccc'
          }}
        >
          {error}
        </div>

      ) : tasks.length === 0 ? (

        // stato lista vuota
        <div
          style={{
            padding: '20px',
            textAlign: 'center',
            color: '#666',
            background: '#f5f5f5',
            borderBottom: '1px solid #ccc'
          }}
        >
          Nessuna attività presente.
        </div>

      ) : (

        // render lista task
        <TaskList
          tasks={tasks}
          selectedId={selectedId}
          onSelect={handleSelect}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          onToggleComplete={handleToggleComplete}
        />
      )}


      {/* dettaglio task selezionata */}
      {selectedTask && (

        <div
          style={{
            marginTop: '16px',
            padding: '10px',
            background: '#f5f5f5'
          }}
        >
          <strong>Descrizione:</strong>{' '}
          {selectedTask.description}
        </div>
      )}
    </div>
  );
};

export default App;