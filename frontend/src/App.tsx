import { useState } from 'react'
import { Greet } from '../wailsjs/go/main/App'

function App() {
  const [name, setName] = useState('')
  const [result, setResult] = useState('Please enter your name below')

  const handleGreet = async () => {
    if (!name.trim()) return
    try {
      const message = await Greet(name)
      setResult(message)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="container">
      <div className="result">{result}</div>
      <div className="input-box">
        <input
          className="input"
          type="text"
          autoComplete="off"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleGreet()}
        />
        <button className="btn" onClick={handleGreet}>
          Greet
        </button>
      </div>
    </div>
  )
}

export default App
