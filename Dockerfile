# Basic development Dockerfile for Laravel + building frontend assets
FROM php:8.2-fpm-alpine

# Install system dependencies and common PHP extensions
RUN apk add --no-cache \
    bash \
    git \
    curl \
    libpng-dev \
    libjpeg-turbo-dev \
    freetype-dev \
    libzip-dev \
    icu-dev \
    libxml2-dev \
    oniguruma-dev \
    g++ \
    make \
    autoconf \
    automake \
    tzdata \
    nodejs \
    npm \
    zip \
    unzip

# Install PHP extensions required by Laravel
RUN docker-php-ext-configure gd --with-jpeg=/usr/include/ --with-freetype=/usr/include/ || true \
    && docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd zip xml

WORKDIR /var/www/html

# Copy composer.json and install PHP deps (if composer present later)
COPY composer.json composer.lock* /var/www/html/

# Install composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

RUN composer install --no-interaction --prefer-dist --no-dev --optimize-autoloader || true

# Copy the rest of the application
COPY . /var/www/html

# Install Node deps and build frontend assets (if package.json exists)
RUN if [ -f package.json ]; then npm install && npm run build; fi

# Ensure storage and bootstrap cache dirs exist
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache || true

EXPOSE 8000

CMD ["sh", "-c", "php artisan key:generate --ansi || true; php artisan migrate --force || true; php artisan serve --host=0.0.0.0 --port=8000"]
