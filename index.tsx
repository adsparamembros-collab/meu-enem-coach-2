/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI } from '@google/genai';
import { marked } from 'marked';

const API_KEY = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: API_KEY });

const SUBJECTS = [
  { name: 'Linguagens e Códigos', icon: '📚' },
  { name: 'Ciências Humanas', icon: '🌍' },
  { name: 'Ciências da Natureza', icon: '🔬' },
  { name: 'Matemática', icon: '➗' },
  { name: 'Redação', icon: '✍️' },
];

const LoginScreen: React.FC<{ onLogin: (email: string) => void }> = ({ onLogin }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  // useEffect(() => {
  //   if ((window as any).google) {
  //     (window as any).google.accounts.id.initialize({
  //       client_id: 'SEU_CLIENT_ID_DO_GOOGLE.apps.googleusercontent.com', // Substitua pelo seu Client ID real
  //       callback: (response: any) => {
  //         console.log("Token JWT ID codificado: " + response.credential);
  //         // Em uma aplicação real, você validaria o token e obteria o email.
  //         // Aqui, vamos simular um login se o popup do Google for usado.
  //         // onLogin('user@google.com'); // Exemplo
  //       }
  //     });

  //     const googleButtonContainer = document.getElementById('googleSignInButton');
  //     if (googleButtonContainer) {
  //       (window as any).google.accounts.id.renderButton(
  //         googleButtonContainer,
  //         { theme: "outline", size: "large", width: "100%", text: "signin_with", shape: "pill", locale: "pt-BR" }
  //       );
  //     }
  //   }
  // }, [onLogin]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); // Limpa erros anteriores

    if (isSignUp) {
      if (password !== confirmPassword) {
        setError('As senhas não coincidem.');
        return;
      }
      if (!name || !email || !password) {
        setError('Por favor, preencha todos os campos.');
        return;
      }
      if (localStorage.getItem(`user_${email}`)) {
          setError('Este email já está cadastrado.');
          return;
      }
      // Salva os dados do usuário com uma foto padrão (null)
      const userData = { name, email, password, photo: null };
      localStorage.setItem(`user_${email}`, JSON.stringify(userData));
      onLogin(email); // Faz login imediatamente após o cadastro
    } else {
      const storedUser = localStorage.getItem(`user_${email}`);
      if (!storedUser) {
        setError('Usuário não encontrado.');
        return;
      }
      const userData = JSON.parse(storedUser);
      if (userData.password === password) {
        onLogin(email);
      } else {
        setError('Senha incorreta.');
      }
    }
  };
  
  const toggleView = (e: React.MouseEvent) => {
      e.preventDefault();
      setIsSignUp(!isSignUp);
      setError('');
      setName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h1 className="login-title">{isSignUp ? 'Cadastre-se' : 'Entrar'}</h1>
        {error && <p className="error-message">{error}</p>}
        <form onSubmit={handleFormSubmit}>
          {isSignUp && (
            <div className="input-group">
              <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="Nome Completo" />
            </div>
          )}
          <div className="input-group">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="Email" />
          </div>
          <div className="input-group">
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Senha" />
          </div>
          {isSignUp && (
            <div className="input-group">
              <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required placeholder="Confirme a Senha" />
            </div>
          )}

          {!isSignUp && <a href="#" className="forgot-password">Esqueceu a senha?</a>}
          
          <button type="submit" className="login-button" aria-label={isSignUp ? 'Cadastrar' : 'Entrar'}>
            {isSignUp ? 'Cadastrar' : 'Entrar'}
          </button>
        </form>
        {/* <div className="social-login">
          <p>OU</p>
          <div id="googleSignInButtonContainer">
            <div id="googleSignInButton"></div>
          </div>
        </div> */}
        <p className="signup-link">
          {isSignUp ? 'Já tem uma conta?' : 'Não tem uma conta?'}
          <a href="#" onClick={toggleView}>{isSignUp ? ' Entrar' : ' Cadastre-se'}</a>
        </p>
      </div>
    </div>
  );
};

const SidebarNav: React.FC<{ onLogout: () => void; activeView: string; setActiveView: (view: string) => void; }> = ({ onLogout, activeView, setActiveView }) => (
    <nav className="sidebar-nav">
        <div className="logo">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            <h2>StudyAI</h2>
        </div>
        <div className="menu-group">
            <p className="menu-label">Menu</p>
            <ul>
                <li><a href="#" className={`menu-item ${activeView === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveView('dashboard')}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg><span>Dashboard</span></a></li>
                <li><a href="#" className={`menu-item ${activeView === 'inbox' ? 'active' : ''}`} onClick={() => setActiveView('inbox')}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg><span>Inbox</span></a></li>
                <li><a href="#" className={`menu-item ${activeView === 'classes' ? 'active' : ''}`} onClick={() => setActiveView('classes')}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg><span>Aulas</span></a></li>
            </ul>
        </div>
        <div className="menu-group">
            <p className="menu-label">Settings</p>
            <ul>
                <li><a href="#" className={`menu-item ${activeView === 'profile' ? 'active' : ''}`} onClick={() => setActiveView('profile')}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3"/><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662"/></svg><span>Meu Perfil</span></a></li>
                <li><a href="#" className="menu-item" onClick={onLogout}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg><span>Sair</span></a></li>
            </ul>
        </div>
    </nav>
);

interface UserData {
    name: string;
    email: string;
    password?: string;
    photo: string | null;
}

const ProfilePanel: React.FC<{ userData: UserData | null }> = ({ userData }) => {
    const getInitials = (name: string) => {
        if (!name) return '';
        const names = name.split(' ');
        return names.length > 1
            ? `${names[0][0]}${names[names.length - 1][0]}`
            : names[0][0];
    };
    
    return (
    <aside className="profile-panel">
        <h4>Perfil do Estudante</h4>
        <div className="profile-card">
            {userData?.photo ? (
                 <img src={userData.photo} alt="User Avatar" className="profile-avatar" />
            ) : (
                <div className="profile-avatar-placeholder">
                    {getInitials(userData?.name || '')}
                </div>
            )}
            <h5>{userData?.name}</h5>
            <p>{userData?.email}</p>
            <div className="profile-stats-icons">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15.478 14.832a.5.5 0 0 0 .558-.832l-3-4a.5.5 0 0 0-.832 0l-3 4a.5.5 0 0 0 .558.832l1.62-1.215a.5.5 0 0 1 .6-.002z"/><path d="M12 13.5V21"/><circle cx="12" cy="6.5" r="3.5"/><circle cx="12" cy="13.5" r="1.5"/></svg>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M12 6v6l4 2"/></svg>
            </div>
        </div>
        <div className="progress-card">
            <h5>Progresso Semanal</h5>
            <div className="progress-bars">
                <div className="bar" style={{ height: '60%' }}></div>
                <div className="bar" style={{ height: '80%' }}></div>
                <div className="bar" style={{ height: '40%' }}></div>
                <div className="bar" style={{ height: '90%' }}></div>
                <div className="bar" style={{ height: '75%' }}></div>
            </div>
        </div>
    </aside>
)};

const StudyView: React.FC<{ subject: string; onBack: () => void; }> = ({ subject, onBack }) => {
    const [topic, setTopic] = useState('');
    const [content, setContent] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const generateContent = async (promptType: string) => {
        if (!topic) {
            alert('Por favor, insira um tópico.');
            return;
        }
        setIsLoading(true);
        setContent('');
        try {
            const model = 'gemini-2.5-flash';
            let prompt = '';

            switch (promptType) {
                case 'summary':
                    prompt = `Crie um resumo conciso e claro sobre "${topic}" para um estudante do ENEM, focando nos pontos mais importantes.`;
                    break;
                case 'quiz':
                    prompt = `Elabore um quiz rápido com 5 questões de múltipla escolha sobre "${topic}", no estilo do ENEM, com gabarito no final.`;
                    break;
                case 'plan':
                    prompt = `Desenvolva um plano de estudos de 3 dias sobre "${topic}" para um estudante do ENEM, dividindo o conteúdo e sugerindo atividades.`;
                    break;
                default:
                    return;
            }

            const response = await ai.models.generateContent({ model, contents: prompt });
            setContent(response.text);

        } catch (error) {
            console.error(error);
            setContent('Desculpe, ocorreu um erro ao gerar o conteúdo.');
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="study-view">
            <button className="back-button" onClick={onBack}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
                Voltar
            </button>
            <h2>{subject}</h2>
            <p className="study-view-subtitle">Qual tópico você quer explorar hoje?</p>
            <input
                type="text"
                className="topic-input"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Ex: Revolução Francesa, Análise Combinatória..."
            />
            <div className="action-buttons">
                <button onClick={() => generateContent('summary')} disabled={isLoading}>Gerar Resumo</button>
                <button onClick={() => generateContent('quiz')} disabled={isLoading}>Criar Quiz</button>
                <button onClick={() => generateContent('plan')} disabled={isLoading}>Plano de Estudos</button>
            </div>
            {isLoading && <div className="loading-container"><div className="spinner"></div></div>}
            {content && <div className="content-display" dangerouslySetInnerHTML={{ __html: marked(content) as string }}></div>}
        </div>
    );
};

const ProfileView: React.FC<{ userData: UserData; onUpdate: (newUserData: UserData) => void; }> = ({ userData, onUpdate }) => {
    if (!userData) {
        return <div className="loading-container"><div className="spinner"></div></div>;
    }

    const [name, setName] = useState(userData.name);
    const [email, setEmail] = useState(userData.email);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [photo, setPhoto] = useState<string | null>(userData.photo);
    const [successMessage, setSuccessMessage] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const getInitials = (name: string) => {
        if (!name) return '';
        const names = name.split(' ');
        return names.length > 1
            ? `${names[0][0]}${names[names.length - 1][0]}`
            : names[0][0];
    };

    const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhoto(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSuccessMessage('');
        if (password && password !== confirmPassword) {
            alert("As senhas não coincidem!");
            return;
        }

        const updatedData: UserData = {
            ...userData,
            name,
            email,
            photo,
        };
        if (password) {
            updatedData.password = password;
        }

        onUpdate(updatedData);
        setSuccessMessage('Perfil atualizado com sucesso!');
        setTimeout(() => setSuccessMessage(''), 3000);
    };

    return (
        <div className="profile-view-container">
            <h2>Meu Perfil</h2>
            <form className="profile-form" onSubmit={handleSubmit}>
                <div className="profile-pic-uploader">
                    {photo ? (
                        <img src={photo} alt="User Avatar" className="profile-avatar-large" />
                    ) : (
                        <div className="profile-avatar-placeholder-large">
                            {getInitials(name)}
                        </div>
                    )}
                    <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" style={{ display: 'none' }} />
                    <button type="button" onClick={() => fileInputRef.current?.click()}>Alterar Foto</button>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="fullName">Nome Completo</label>
                        <input id="fullName" type="text" value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="password">Nova Senha</label>
                        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Deixe em branco para não alterar" />
                    </div>
                    <div className="form-group">
                        <label htmlFor="confirmPassword">Confirmar Nova Senha</label>
                        <input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                    </div>
                </div>
                <button type="submit" className="save-changes-button">Salvar Alterações</button>
                {successMessage && <p className="success-message">{successMessage}</p>}
            </form>
        </div>
    );
};

const Dashboard: React.FC<{ userData: UserData | null, onSelectSubject: (subject: string) => void }> = ({ userData, onSelectSubject }) => (
    <div className="content-area">
        <h2>O que vamos estudar hoje, {userData?.name?.split(' ')[0] || 'Estudante'}?</h2>
        <div className="subjects-grid">
            {SUBJECTS.map((subject) => (
                <div key={subject.name} className="subject-card" onClick={() => onSelectSubject(subject.name)}>
                    <div className="icon">{subject.icon}</div>
                    <h3>{subject.name}</h3>
                </div>
            ))}
        </div>
    </div>
);

const App: React.FC = () => {
    const [userEmail, setUserEmail] = useState<string | null>(localStorage.getItem('loggedInUser'));
    const [userData, setUserData] = useState<UserData | null>(null);
    const [activeView, setActiveView] = useState('dashboard');
    const [selectedSubject, setSelectedSubject] = useState<string | null>(null);

    useEffect(() => {
        if (userEmail) {
            const storedUser = localStorage.getItem(`user_${userEmail}`);
            if (storedUser) {
                setUserData(JSON.parse(storedUser));
            }
        }
    }, [userEmail]);

    const handleLogin = (email: string) => {
        localStorage.setItem('loggedInUser', email);
        setUserEmail(email);
    };

    const handleLogout = () => {
        localStorage.removeItem('loggedInUser');
        setUserEmail(null);
        setUserData(null);
    };

    const handleSelectSubject = (subject: string) => {
        setSelectedSubject(subject);
        setActiveView('study');
    };

    const handleBackToDashboard = () => {
        setSelectedSubject(null);
        setActiveView('dashboard');
    };
    
    const handleUpdateUser = (newUserData: UserData) => {
        const oldEmail = userEmail;
        const newEmail = newUserData.email;

        // Armazena os novos dados
        localStorage.setItem(`user_${newEmail}`, JSON.stringify(newUserData));

        // Se o email mudou, remove o registro antigo e atualiza o usuário logado
        if (oldEmail && oldEmail !== newEmail) {
            localStorage.removeItem(`user_${oldEmail}`);
            localStorage.setItem('loggedInUser', newEmail);
            setUserEmail(newEmail); // Atualiza o estado para refletir a mudança de email
        }
        
        setUserData(newUserData); // Atualiza os dados na UI imediatamente
    };
    
    const getInitials = (name: string) => {
        if (!name) return '';
        const names = name.split(' ');
        return names.length > 1
            ? `${names[0][0]}${names[names.length - 1][0]}`
            : names[0][0];
    };

    if (!userEmail || !userData) {
        return <LoginScreen onLogin={handleLogin} />;
    }

    return (
        <div className="dashboard-container">
            <SidebarNav onLogout={handleLogout} activeView={activeView} setActiveView={setActiveView} />
            <main className="main-content">
                <header className="main-header">
                    <div className="search-bar">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                        <input type="text" placeholder="Pesquisar..." />
                    </div>
                     <div className="user-profile-header">
                        <span>Olá, {userData.name?.split(' ')[0] || 'Estudante'}</span>
                        {userData.photo ? (
                            <img src={userData.photo} alt="Avatar" className="header-avatar" />
                        ) : (
                            <div className="header-avatar-placeholder">{getInitials(userData.name)}</div>
                        )}
                    </div>
                </header>

                {activeView === 'dashboard' && <Dashboard userData={userData} onSelectSubject={handleSelectSubject} />}
                {activeView === 'study' && selectedSubject && <StudyView subject={selectedSubject} onBack={handleBackToDashboard} />}
                {activeView === 'profile' && <ProfileView userData={userData} onUpdate={handleUpdateUser} />}
                {activeView === 'inbox' && <h2>Inbox (em breve)</h2>}
                {activeView === 'classes' && <h2>Aulas (em breve)</h2>}

            </main>
            <ProfilePanel userData={userData} />
        </div>
    );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);