import moktakImage from './assets/moktak.webp'
import './App.css'

function App() {
  return (
    <main className="welcome">
      <img
        className="welcome__symbol"
        src={moktakImage}
        alt="연한 갈색 나무 목탁"
        width="160"
        height="160"
        decoding="async"
        draggable={false}
      />
      <p className="welcome__name">열반업~</p>
      <h1>잠깐, 마음을 쉬어가요.</h1>
      <p className="welcome__description">
        목탁을 두드리고, 염주를 굴리며<br />
        나만의 속도로 머무는 시간.
      </p>
    </main>
  )
}

export default App
