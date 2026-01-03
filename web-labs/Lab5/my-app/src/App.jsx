import { useState } from 'react'
import './App.css'

function App() {
  const [movies, setMovies] = useState([])
  const [movieTitle, setMovieTitle] = useState('')
  const [movieReview, setMovieReview] = useState('')
  const [movieRating, setMovieRating] = useState(5)

  const addMovie = () => {
    if (movieTitle.trim()) {
      const newMovie = {
        id: Date.now(),
        title: movieTitle,
        review: movieReview,
        rating: parseInt(movieRating)
      }
      setMovies([newMovie, ...movies])
      setMovieTitle('')
      setMovieReview('')
      setMovieRating(5)
    }
  }

  const removeMovie = (id) => {
    setMovies(movies.filter(movie => movie.id !== id))
  }

  const updateRating = (id, newRating) => {
    setMovies(movies.map(movie =>
      movie.id === id ? { ...movie, rating: newRating } : movie
    ))
  }

  const renderStars = (rating) => {
    return '⭐'.repeat(rating)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      addMovie()
    }
  }

  return (
    <div className="app-container">
      <header className="header">
        <h1>🎬 Movies Watch List</h1>
        <p className="subtitle">Track and rate your favorite movies</p>
      </header>

      <main className="main-content">
        {/* Add Movie Form */}
        <section className="add-movie-section">
          <div className="form-group">
            <label htmlFor="movieTitle">Movie Title</label>
            <input
              id="movieTitle"
              type="text"
              value={movieTitle}
              onChange={(e) => setMovieTitle(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter movie title..."
              className="input-field"
            />
          </div>

          <div className="form-group">
            <label htmlFor="movieReview">Your Review</label>
            <textarea
              id="movieReview"
              value={movieReview}
              onChange={(e) => setMovieReview(e.target.value)}
              placeholder="Write your thoughts about the movie..."
              className="input-field textarea"
              rows="3"
            />
          </div>

          <div className="form-group">
            <label htmlFor="movieRating">Rating (1-5 stars)</label>
            <select
              id="movieRating"
              value={movieRating}
              onChange={(e) => setMovieRating(e.target.value)}
              className="input-field"
            >
              <option value="1">1 ⭐</option>
              <option value="2">2 ⭐</option>
              <option value="3">3 ⭐</option>
              <option value="4">4 ⭐</option>
              <option value="5">5 ⭐</option>
            </select>
          </div>

          <button onClick={addMovie} className="btn-add">
            + Add Movie
          </button>
        </section>

        {/* Movies List */}
        <section className="movies-section">
          <h2>Your Movies ({movies.length})</h2>

          {movies.length === 0 ? (
            <div className="empty-state">
              <p>📽️ No movies yet! Add your first one above.</p>
            </div>
          ) : (
            <div className="movies-grid">
              {movies.map((movie) => (
                <div key={movie.id} className="movie-card">
                  <div className="movie-header">
                    <h3 className="movie-title">{movie.title}</h3>
                    <button
                      onClick={() => removeMovie(movie.id)}
                      className="btn-remove"
                      title="Remove movie"
                    >
                      ✕
                    </button>
                  </div>

                  {movie.review && (
                    <p className="movie-review">"{movie.review}"</p>
                  )}

                  <div className="movie-rating">
                    <div className="stars-display">
                      {renderStars(movie.rating)}
                    </div>
                    <select
                      value={movie.rating}
                      onChange={(e) =>
                        updateRating(movie.id, parseInt(e.target.value))
                      }
                      className="rating-select"
                    >
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3</option>
                      <option value="4">4</option>
                      <option value="5">5</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Statistics */}
        {movies.length > 0 && (
          <section className="stats-section">
            <div className="stat-card">
              <span className="stat-label">Total Movies</span>
              <span className="stat-value">{movies.length}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Average Rating</span>
              <span className="stat-value">
                {(movies.reduce((sum, m) => sum + m.rating, 0) / movies.length).toFixed(1)}⭐
              </span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Highest Rated</span>
              <span className="stat-value">
                {Math.max(...movies.map(m => m.rating))}⭐
              </span>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
