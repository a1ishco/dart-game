import { useState, useEffect } from 'react'
import './App.css'
import DartGame from './components/DartGame'
import LoadingPage from './components/LoadingPage'

function App() {
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        // Show loading page for 2 seconds, then transition to game
        const timer = setTimeout(() => {
            setIsLoading(false)
        }, 2000)

        return () => clearTimeout(timer)
    }, [])

    return (
        <div className="App">
            {isLoading ? <LoadingPage /> : <DartGame />}
        </div>
    )
}

export default App
