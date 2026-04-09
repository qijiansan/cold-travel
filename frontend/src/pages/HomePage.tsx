import { Link } from 'react-router-dom'

function HomePage() {
  return (
    <div className="container">
      <h1>冷门旅行</h1>
      <p>发现世界各地的小众旅行目的地</p>
      
      <nav>
        <Link to="/search">搜索目的地</Link>
        <Link to="/map">地图探索</Link>
      </nav>
    </div>
  )
}

export default HomePage
