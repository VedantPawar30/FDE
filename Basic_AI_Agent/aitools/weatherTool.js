const dotenv = require("dotenv");
dotenv.config();

exports.currentWeather = async ({ city }) => {
    console.log("Weather tool called");

    const url = new URL(
        "https://api.weatherapi.com/v1/current.json"
    );

    url.searchParams.set("key", process.env.WEATHER_API_KEY);
    url.searchParams.set("q", city);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(await response.text());
    }

    const data = await response.json();

    return {
        city: data.location.name,
        country: data.location.country,
        temperature: data.current.temp_c,
        feelsLike: data.current.feelslike_c,
        condition: data.current.condition.text,
        humidity: data.current.humidity,
        windKph: data.current.wind_kph
    };
}
