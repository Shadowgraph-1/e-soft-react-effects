import { Sun } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import WeatherSkeleton from "../../components/ui/WeatherSkeleton";

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const DEFAULT_CITY = "Тюмень";
const MSG_WEATHER_FAIL = "Не удалось получить данные";
const MSG_GEO_DEFAULT = `Не удалось получить данные для города ${DEFAULT_CITY}`;

function WeatherWidget() {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [city, setCity] = useState(DEFAULT_CITY);
  const [query, setQuery] = useState(DEFAULT_CITY);
  const [refreshToken, setRefreshToken] = useState(0);
  const [geoError, setGeoError] = useState(null);
  const [weatherError, setWeatherError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  const requestFromUserRef = useRef(false);

  const fetchWeatherForCity = useCallback(
    async (signal, cityName, fromUser) => {
      if (!API_KEY?.trim()) {
        setGeoError("Нет API-ключа (VITE_OPENWEATHER_API_KEY)");
        setLoading(false);
        return;
      }

      const trimmed = (cityName ?? "").trim();
      if (!trimmed) {
        setLoading(false);
        return;
      }

      setLoading(true);

      const handleGeoFail = () => {
        if (fromUser) {
          const label = trimmed;
          setCity("");
          setGeoError(
            `Не удалось получить данные для города ${label || "…"}`,
          );
          setWeatherError(null);
        } else {
          setCity("");
          setQuery("");
          setWeather(null);
          setForecast(null);
          setGeoError(MSG_GEO_DEFAULT);
          setWeatherError(null);
        }
      };

      let geoOk = false;

      try {
        const q = encodeURIComponent(trimmed);
        const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${q}&limit=1&appid=${API_KEY}`;
        const geoRes = await fetch(geoUrl, { signal });
        const geoData = await geoRes.json();

        if (!geoRes.ok || !Array.isArray(geoData) || geoData.length === 0) {
          handleGeoFail();
          return;
        }

        geoOk = true;
        setGeoError(null);

        const { lat, lon } = geoData[0];

        const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        const weatherRes = await fetch(weatherUrl, { signal });
        const weatherData = await weatherRes.json();

        if (!weatherRes.ok) {
          setWeather(null);
          setForecast(null);
          setWeatherError(MSG_WEATHER_FAIL);
          return;
        }

        setWeather(weatherData);

        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        const forecastRes = await fetch(forecastUrl, { signal });
        const forecastData = await forecastRes.json();

        if (!forecastRes.ok) {
          setWeather(null);
          setForecast(null);
          setWeatherError(MSG_WEATHER_FAIL);
          return;
        }

        setForecast(forecastData);
        setWeatherError(null);
      } catch (err) {
        if (err.name === "AbortError") return;
        if (geoOk) {
          setWeather(null);
          setForecast(null);
          setWeatherError(MSG_WEATHER_FAIL);
        } else if (fromUser) {
          setCity("");
          setGeoError(
            `Не удалось получить данные для города ${trimmed || "…"}`,
          );
          setWeatherError(null);
        } else {
          setCity("");
          setQuery("");
          setWeather(null);
          setForecast(null);
          setGeoError(MSG_GEO_DEFAULT);
          setWeatherError(null);
        }
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!query?.trim()) {
      setLoading(false);
      return;
    }

    const fromUser = requestFromUserRef.current;
    requestFromUserRef.current = false;

    const controller = new AbortController();
    fetchWeatherForCity(controller.signal, query, fromUser);
    return () => controller.abort();
  }, [query, refreshToken, fetchWeatherForCity]);

  const handleCityChange = (value) => {
    setCity(value);
    setGeoError(null);
  };

  const handleCheckWeather = () => {
    requestFromUserRef.current = true;
    const name = city.trim() || DEFAULT_CITY;
    setCity(name);
    setQuery(name);
    setRefreshToken((t) => t + 1);
  };

  const daily =
    forecast?.list?.filter((item) => item.dt_txt.includes("12:00:00")) ?? [];

  return (
    <div className="w-full overflow-hidden rounded-lg border border-neutral-200/80 bg-white shadow-sm">
      <div className="flex min-h-11 items-center gap-3 border-b border-neutral-200/80 bg-neutral-50/90 px-3 py-2">
        <div className="flex min-w-0 shrink-0 items-center gap-2">
          <Sun
            size={18}
            strokeWidth={2}
            className="shrink-0 text-amber-500"
            aria-hidden
          />
          <span className="text-sm font-semibold leading-none tracking-tight text-neutral-900">
            Weather
          </span>
        </div>
        <div className="flex min-w-0 flex-1 items-center justify-end">
          {editing && !loading ? (
            <input
              type="text"
              autoFocus
              disabled={loading}
              value={city}
              onChange={(e) => handleCityChange(e.target.value)}
              onBlur={() => setEditing(false)}
              onKeyDown={(e) => e.key === "Enter" && setEditing(false)}
              className="h-7 w-full min-w-0 max-w-40 border-b border-neutral-400 bg-transparent text-right text-sm font-medium leading-none text-neutral-800 outline-none sm:max-w-56 disabled:cursor-not-allowed disabled:opacity-60"
            />
          ) : (
            <span
              role="button"
              tabIndex={loading ? -1 : 0}
              onClick={() => !loading && setEditing(true)}
              onKeyDown={(e) =>
                !loading && e.key === "Enter" && setEditing(true)
              }
              className={`max-w-40 truncate text-right text-sm font-medium leading-none text-neutral-800 sm:max-w-56 ${
                loading
                  ? "cursor-not-allowed opacity-60"
                  : "cursor-pointer hover:underline"
              }`}
            >
              {city}
            </span>
          )}
        </div>
      </div>

      {geoError ? (
        <div className="border-b border-neutral-200/80 bg-white px-3 pb-2 pt-0">
          <p className="text-right text-xs leading-snug text-red-600">
            {geoError}
          </p>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 px-3 py-3">
        {loading && weatherError ? (
          <p className="text-xs leading-snug text-red-600">{weatherError}</p>
        ) : null}
        {loading ? (
          <WeatherSkeleton />
        ) : (
          <div className="flex min-h-11 flex-col justify-center gap-1">
            {weather && !weatherError ? (
              <p className="text-xs leading-snug text-neutral-600">
                {weather.name}: {Math.round(weather.main?.temp ?? 0)}°C,{" "}
                {weather.weather?.[0]?.description ?? "—"}
              </p>
            ) : null}
            {weatherError ? (
              <p className="text-xs leading-snug text-red-600">
                {weatherError}
              </p>
            ) : null}
          </div>
        )}

        {!loading && daily.length > 0 && !weatherError ? (
          <div className="grid grid-cols-5 gap-1.5">
            {daily.map((day, index) => (
              <div
                key={index}
                className="flex min-h-19 flex-col items-center justify-between gap-1 rounded-md border border-neutral-200 bg-neutral-50/50 px-0.5 py-2 text-center"
              >
                <span className="text-[10px] font-medium uppercase leading-none tracking-wide text-neutral-500">
                  {new Date(day.dt_txt).toLocaleDateString("en-US", {
                    weekday: "short",
                  })}
                </span>
                <span className="text-sm font-bold leading-none text-neutral-900">
                  {Math.round(day.main.temp)}°
                </span>
                <span className="line-clamp-2 min-h-8 px-0.5 text-[9px] leading-tight text-neutral-500">
                  {day.weather?.[0]?.description}
                </span>
              </div>
            ))}
          </div>
        ) : null}

        <button
          type="button"
          disabled={loading}
          onClick={handleCheckWeather}
          className="mt-0.5 w-full cursor-pointer rounded-md border border-neutral-900 bg-black py-2 text-sm font-medium leading-none text-white transition-colors hover:bg-neutral-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Check..." : "Check weather"}
        </button>
      </div>
    </div>
  );
}

export default WeatherWidget;
