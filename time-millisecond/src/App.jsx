import { useState } from 'react'

function App() {
  const [milliseconds, setMilliseconds] = useState('')
  const [selectedDate, setSelectedDate] = useState(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    const ms = parseInt(milliseconds)
    if (!isNaN(ms)) {
      setSelectedDate(new Date(ms))
    }
  }

  return (
    <>
      <h1>EXTREME DATE PICKING EXPERIENCE</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="date">Pick a date:</label>
        <br />
        <input 
          type="number" 
          id="date" 
          name="date"
          value={milliseconds}
          onChange={(e) => setMilliseconds(e.target.value)}
          placeholder="e.g., -631152000000"
        />
        <br />
        <button type="submit">Submit</button>
      </form>
      
      {selectedDate && (
        <div>
          <h2>You selected:</h2>
          <p>{selectedDate.toDateString()}</p>
        </div>
      )}
    </>
  )
}

export default App