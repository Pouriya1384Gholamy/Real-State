import { Routes, Route } from 'react-router-dom'
import Home from './Pages/Home/Home'
import Properties from './Pages/Properties/Properties'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/properties" element={<Properties />} />
    </Routes>
  )
}

export default App