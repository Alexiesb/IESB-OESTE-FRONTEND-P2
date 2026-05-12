import { useState, useEffect, useRef, FormEvent } from 'react';
import { LoginInput } from '../LoginInput';
import { LoginActions } from '../LoginActions';
import { VIEW_MODES, ViewMode } from '../../constants/auth';
import { useAuthContext } from '../../context/auth/AuthContext';
import styles from './styles.module.css';

export function LoginForm() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>(VIEW_MODES.LOGIN);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackType, setFeedbackType] = useState<'success' | 'info' | 'error' | ''>('');

  const usernameRef = useRef<HTMLInputElement>(null);
  const { login, error, clearError } = useAuthContext();

  useEffect(() => {
    if (usernameRef.current) {
      usernameRef.current.focus();
    }
  }, [viewMode]);

  useEffect(() => {
    if (!feedbackMessage) return;
    const timer = setTimeout(() => {
      setFeedbackMessage('');
      setFeedbackType('');
    }, 5000);
    return () => clearTimeout(timer);
  }, [feedbackMessage]);

  useEffect(() => {
    if (error) {
      setFeedbackMessage(error);
      setFeedbackType('error');
      clearError();
    }
  }, [error, clearError]);

  function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!username.trim() || !password.trim()) {
      setFeedbackMessage('Por favor, preencha todos os campos.');
      setFeedbackType('error');
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      const success = login(username, password);
      if (success) {
        setFeedbackMessage('Login realizado com sucesso! Redirecionando...');
        setFeedbackType('success');
      }
      setIsSubmitting(false);
    }, 800);
  }

  function handleRegisterClick() {
    setViewMode(VIEW_MODES.REGISTER);
    setFeedbackMessage('Fluxo de cadastro ainda será implementado em uma próxima etapa.');
    setFeedbackType('info');
  }

  function handleRecoverClick() {
    setViewMode(VIEW_MODES.RECOVER);
    setFeedbackMessage('Fluxo de recuperação de senha ainda será implementado em uma próxima etapa.');
    setFeedbackType('info');
  }

  function handleBackToLogin() {
    setViewMode(VIEW_MODES.LOGIN);
    setFeedbackMessage('');
    setFeedbackType('');
    setUsername('');
    setPassword('');
  }

  if (viewMode === VIEW_MODES.REGISTER) {
    return (
      <div className={styles.alternativeView}>
        <div className={styles.alternativeIcon}>📋</div>
        <h2 className={styles.alternativeTitle}>Criar Conta</h2>
        <p className={styles.alternativeText}>
          O fluxo de cadastro ainda será implementado em uma próxima etapa.
        </p>
        <p className={styles.alternativeSubtext}>
          Por enquanto, utilize as credenciais de demonstração para acessar o sistema.
        </p>
        <button
          type='button'
          className={styles.backButton}
          onClick={handleBackToLogin}
        >
          ← Voltar para o login
        </button>
      </div>
    );
  }

  if (viewMode === VIEW_MODES.RECOVER) {
    return (
      <div className={styles.alternativeView}>
        <div className={styles.alternativeIcon}>🔑</div>
        <h2 className={styles.alternativeTitle}>Recuperar Senha</h2>
        <p className={styles.alternativeText}>
          O fluxo de recuperação de senha ainda será implementado em uma próxima etapa.
        </p>
        <p className={styles.alternativeSubtext}>
          Por enquanto, utilize as credenciais de demonstração para acessar o sistema.
        </p>
        <button
          type='button'
          className={styles.backButton}
          onClick={handleBackToLogin}
        >
          ← Voltar para o login
        </button>
      </div>
    );
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleLoginSubmit}
      noValidate
      aria-label='Formulário de login'
    >
      {feedbackMessage && (
        <div
          className={`${styles.feedback} ${styles[feedbackType]}`}
          role='alert'
          aria-live='polite'
        >
          {feedbackMessage}
        </div>
      )}

      <LoginInput
        id='username'
        label='Usuário / E-mail'
        type='email'
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder='usuario@pomodoro.com'
        required
      />

      <LoginInput
        id='password'
        label='Senha'
        type='password'
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder='••••••••'
        required
      />

      <p className={styles.hint} aria-label='Dica de acesso'>
        <span className={styles.hintLabel}>Demo:</span>{' '}
        usuario@pomodoro.com · pomodoro123
      </p>

      <LoginActions
        onRegisterClick={handleRegisterClick}
        onRecoverClick={handleRecoverClick}
        isSubmitting={isSubmitting}
      />
    </form>
  );
}
