import React from 'react';
import ReactDOM from 'react-dom/client';
import './style.css';

type Message = {
    id: number;
    content: string;
    created_at: string;
};

function App() {
    const [messages, setMessages] = React.useState<Message[]>([]);
    const [content, setContent] = React.useState('');
    const [status, setStatus] = React.useState('Loading messages...');
    const [saving, setSaving] = React.useState(false);

    const loadMessages = React.useCallback(async () => {
        setStatus('Loading messages...');

        const response = await fetch('/api/messages');

        if (!response.ok) {
            throw new Error('Failed to load messages from the backend');
        }

        const data = (await response.json()) as Message[];
        setMessages(data);
        setStatus(`Connected to API. ${data.length} messages loaded.`);
    }, []);

    React.useEffect(() => {
        loadMessages().catch((error: Error) => {
            setStatus(error.message);
        });
    }, [loadMessages]);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!content.trim()) {
            setStatus('Enter a message before submitting.');
            return;
        }

        setSaving(true);

        try {
            const response = await fetch('/api/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ content }),
            });

            if (!response.ok) {
                throw new Error('Failed to save the message');
            }

            setContent('');
            await loadMessages();
            setStatus('Message saved to PostgreSQL through the API.');
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Request failed';
            setStatus(message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <main className="shell">
            <section className="hero">
                <p className="eyebrow">Kubernetes demo stack</p>
                <h1>Frontend, backend, and database working together.</h1>
                <p className="lede">
                    This page calls a Node.js API, which stores and reads records from PostgreSQL.
                </p>
                <div className="status-card">
                    <span className="status-dot" aria-hidden="true" />
                    <span>{status}</span>
                </div>
            </section>

            <section className="grid">
                <article className="panel accent">
                    <h2>How the services communicate</h2>
                    <ul>
                        <li>Browser to frontend service</li>
                        <li>Frontend to backend at <strong>/api</strong></li>
                        <li>Backend to PostgreSQL over the cluster network</li>
                    </ul>
                </article>

                <article className="panel">
                    <h2>Create a message</h2>
                    <form onSubmit={handleSubmit} className="composer">
                        <textarea
                            value={content}
                            onChange={(event) => setContent(event.target.value)}
                            placeholder="Type a message that should be stored in the database"
                            rows={5}
                        />
                        <button type="submit" disabled={saving}>
                            {saving ? 'Saving...' : 'Save message'}
                        </button>
                    </form>
                </article>
            </section>

            <section className="panel">
                <div className="panel-header">
                    <h2>Stored messages</h2>
                    <button type="button" className="ghost" onClick={() => loadMessages().catch((error: Error) => setStatus(error.message))}>
                        Refresh
                    </button>
                </div>

                <div className="message-list">
                    {messages.map((message) => (
                        <article key={message.id} className="message-card">
                            <p>{message.content}</p>
                            <time dateTime={message.created_at}>
                                {new Date(message.created_at).toLocaleString()}
                            </time>
                        </article>
                    ))}
                </div>
            </section>
        </main>
    );
}

ReactDOM.createRoot(document.getElementById('app') as HTMLElement).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
);