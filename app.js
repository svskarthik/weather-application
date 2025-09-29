class WeatherApp {
    constructor() {
        this.apiKey = 'f00c38e0279b7bc85480c3fe775d518c';
        this.apiEndpoint = 'https://api.openweathermap.org/data/2.5/weather';
        this.iconEndpoint = 'https://openweathermap.org/img/wn/';
        this.defaultCity = 'Nellore';
        
        this.initializeElements();
        this.addEventListeners();
        this.loadDefaultWeather();
    }

    initializeElements() {
        this.cityInput = document.getElementById('cityInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.loadingIndicator = document.getElementById('loadingIndicator');
        this.errorMessage = document.getElementById('errorMessage');
        this.weatherCard = document.getElementById('weatherCard');
        
        this.cityName = document.getElementById('cityName');
        this.countryName = document.getElementById('countryName');
        this.weatherIcon = document.getElementById('weatherIcon');
        this.temperature = document.getElementById('temperature');
        this.weatherDescription = document.getElementById('weatherDescription');
        this.feelsLike = document.getElementById('feelsLike');
        this.humidity = document.getElementById('humidity');
        this.windSpeed = document.getElementById('windSpeed');
        
       
        this.searchText = this.searchBtn.querySelector('.search-text');
        this.buttonSpinner = this.searchBtn.querySelector('.loading-spinner');
    }

    addEventListeners() {
        this.searchBtn.addEventListener('click', () => this.handleSearch());
        this.cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearch();
            }
        });
        

        this.cityInput.addEventListener('input', () => {
            this.hideError();
        });
    }

    async loadDefaultWeather() {
        
        await this.fetchWeather(this.defaultCity, true);
    }

    async handleSearch() {
        const cityName = this.cityInput.value.trim();
        
        if (!cityName) {
            this.showError('Please enter a city name');
            return;
        }

        await this.fetchWeather(cityName, false);
    }

    async fetchWeather(cityName, isInitialLoad = false) {
        try {
            
            this.showLoading();
            this.setButtonLoading(true);
            
            const fetchPromise = fetch(
                `${this.apiEndpoint}?q=${encodeURIComponent(cityName)}&appid=${this.apiKey}&units=metric`
            );
            
            const delayPromise = new Promise(resolve => setTimeout(resolve, isInitialLoad ? 800 : 500));
            
            const [response] = await Promise.all([fetchPromise, delayPromise]);

            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error('City not found');
                } else if (response.status === 401) {
                    throw new Error('API key invalid');
                } else {
                    throw new Error('Weather data unavailable');
                }
            }

            const weatherData = await response.json();
            await this.displayWeather(weatherData);
            
        } catch (error) {
            console.error('Error fetching weather data:', error);
            this.showError(error.message);
        } finally {
            this.hideLoading();
            this.setButtonLoading(false);
        }
    }

    async displayWeather(data) {

        this.hideError();
        this.hideLoading();
        
        this.cityName.textContent = data.name;
        this.countryName.textContent = data.sys.country;

        const iconCode = data.weather[0].icon;
        const iconUrl = `${this.iconEndpoint}${iconCode}@2x.png`;
        
       
        const iconImg = new Image();
        iconImg.onload = () => {
            this.weatherIcon.src = iconUrl;
            this.weatherIcon.alt = data.weather[0].description;
            this.weatherIcon.style.opacity = '1';
        };
        iconImg.onerror = () => {
            
            this.weatherIcon.style.opacity = '0';
            console.warn('Weather icon failed to load:', iconUrl);
        };
        iconImg.src = iconUrl;

        this.temperature.textContent = Math.round(data.main.temp);

        this.weatherDescription.textContent = data.weather[0].description;

        
        this.feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
        this.humidity.textContent = `${data.main.humidity}%`;
        this.windSpeed.textContent = `${Math.round(data.wind.speed * 10) / 10} m/s`;

        setTimeout(() => {
            this.weatherCard.classList.remove('hidden');
        }, 100);

        
        if (this.cityInput.value.trim() && 
            this.cityInput.value.trim().toLowerCase() !== this.defaultCity.toLowerCase()) {
            this.cityInput.value = '';
        }
    }

    showLoading() {
        this.hideError();
        this.weatherCard.classList.add('hidden');
        this.loadingIndicator.classList.remove('hidden');
    }

    hideLoading() {
        this.loadingIndicator.classList.add('hidden');
    }

    showError(message) {
        this.hideLoading();
        this.weatherCard.classList.add('hidden');
        this.errorMessage.classList.remove('hidden');
        
        
        const errorText = this.errorMessage.querySelector('p');
        if (message && message !== 'City not found') {
            errorText.textContent = message;
        } else {
            errorText.textContent = 'Please check the city name and try again.';
        }
    }

    hideError() {
        this.errorMessage.classList.add('hidden');
    }

    setButtonLoading(isLoading) {
        if (isLoading) {
            this.searchText.classList.add('hidden');
            this.buttonSpinner.classList.remove('hidden');
            this.searchBtn.disabled = true;
        } else {
            this.searchText.classList.remove('hidden');
            this.buttonSpinner.classList.add('hidden');
            this.searchBtn.disabled = false;
        }
    }
}


document.addEventListener('DOMContentLoaded', () => {
    new WeatherApp();
});


window.addEventListener('online', () => {
    console.log('Network connection restored');
});

window.addEventListener('offline', () => {
    console.log('Network connection lost');
});