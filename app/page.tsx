export default function Home() {
  return (
    <main style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '2rem',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
        Cihan Operations App
      </h1>
      <p style={{ fontSize: '1.25rem', color: '#666' }}>
        Welcome to the operations management platform
      </p>
    </main>
  )
}
