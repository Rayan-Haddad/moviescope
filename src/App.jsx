import { getTrendingMovies, updateSearchCount } from './appwrite.js';
import MovieCard from './components/MovieCard.jsx';
import Search from './components/Search.jsx'
import Spinner from './components/Spinner.jsx'
import { useState, useEffect } from 'react'
import { useDebounce } from 'react-use';

const API_BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const API_OPTIONS = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`
  }
}

const App = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [trendingMovies, setTrendingMovies] = useState([]);
  useDebounce(() => setDebouncedSearchTerm(searchTerm), 500, [searchTerm])
  const fetchMovie = async (query = '') => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const endpoit = query ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}` :
        `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;
      const response = await fetch(endpoit, API_OPTIONS);
      if (!response.ok) {
        throw new Error("Error fetching movies");
      }
      const data = await response.json();
      if (data.Response === 'False') {
        setErrorMsg(data.Error || "Error fetching the movies");
        setMovies([]);
        return;
      }
      setMovies(data.results || []);
      if (query && data.results.length > 0) {
        await updateSearchCount(data.results[0], query);
      }
    } catch (error) {
      console.log(`Error fetching movies: ${error}`)
      setErrorMsg('Error fetching movies, try again later');
    } finally {
      setIsLoading(false);
    }

  }

  const loadTrendingMovies = async () => {
    try {
      const movies = await getTrendingMovies();
      setTrendingMovies(movies);
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    fetchMovie(debouncedSearchTerm);
  }, [debouncedSearchTerm])

  useEffect(() => {
    loadTrendingMovies();
  }, [])

  return (
    <main>
      <div className="pattern"></div>
      <div className="wrapper">
        <header>
          <img src="./hero.png" alt="Hero banner" />
          <h1>Find <span className="text-gradient">Movies</span> You'll Enjoy Without The Hassle</h1>
          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </header>
        {trendingMovies.length > 0 && (
          <section className='trending'>
            <h2>Trending</h2>
            <ul>{
              trendingMovies.map((movie, index) => (
                <li key={movie.$id}>
                  <p>{index + 1}</p>
                  <img src={movie.poster_url} alt="movie poster" />
                </li>
              ))
            }</ul>
          </section>
        )}
        <section className="all-movies">
          <h2>Popular</h2>
          {isLoading ? <Spinner /> :
            errorMsg ? (<p className='text-red-500'>{errorMsg}</p>) : (<ul> {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}</ul>)}
        </section>
      </div>
    </main>
  )
}

export default App
