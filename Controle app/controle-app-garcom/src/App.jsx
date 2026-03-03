// src/App.jsx
import { Outlet } from 'react-router-dom';

function App() {
  return (
    <div className="App">
      <main>
        <Outlet /> {/* As páginas do nosso roteador serão renderizadas aqui */}
      </main>
    </div>
  );
}

export default App;
