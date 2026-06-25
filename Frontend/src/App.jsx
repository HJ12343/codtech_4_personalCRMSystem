import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import Header from './components/Header.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ContactForm from './pages/ContactForm.jsx';
import ContactDetails from './pages/ContactDetails.jsx';
import TasksPage from './pages/TasksPage.jsx';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="bg-blob-container">
          <div className="bg-blob blob-1"></div>
          <div className="bg-blob blob-2"></div>
          <div className="bg-blob blob-3"></div>
        </div>

        <Header />

        <main>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/contacts/new" element={<ContactForm />} />
            <Route path="/contacts/edit/:id" element={<ContactForm />} />
            <Route path="/contacts/:id" element={<ContactDetails />} />
            <Route path="/tasks" element={<TasksPage />} />
          </Routes>
        </main>
      </Router>
    </AuthProvider>
  );
}

export default App;
