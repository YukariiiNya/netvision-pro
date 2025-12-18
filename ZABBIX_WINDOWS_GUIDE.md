# 🪟 Полный гайд по установке Zabbix на Windows

## 📋 Содержание

1. [Требования](#требования)
2. [Установка через Docker Desktop (Рекомендуется)](#установка-через-docker-desktop)
3. [Установка вручную](#установка-вручную)
4. [Настройка Zabbix](#настройка-zabbix)
5. [Установка Zabbix Agent на Windows](#установка-zabbix-agent)
6. [Интеграция с NetVision Pro](#интеграция-с-netvision-pro)
7. [Решение проблем](#решение-проблем)

---

## 🎯 Требования

### Минимальные требования:
- **ОС:** Windows 10/11 или Windows Server 2016+
- **RAM:** 4 GB (рекомендуется 8 GB)
- **Диск:** 10 GB свободного места
- **Процессор:** 2 ядра (рекомендуется 4)

### Необходимое ПО:
- Права администратора
- Доступ в интернет для загрузки

---

## 🐳 Установка через Docker Desktop (Рекомендуется)

Это самый простой и быстрый способ запустить Zabbix на Windows.

### Шаг 1: Установка Docker Desktop

1. **Скачайте Docker Desktop:**
   - Перейдите на https://www.docker.com/products/docker-desktop/
   - Нажмите **Download for Windows**
   - Скачайте установщик (около 500 MB)

2. **Установите Docker Desktop:**
   ```
   - Запустите установщик Docker Desktop Installer.exe
   - Следуйте инструкциям мастера установки
   - Убедитесь что включена опция "Use WSL 2 instead of Hyper-V"
   - Нажмите "Install"
   - После установки перезагрузите компьютер
   ```

3. **Запустите Docker Desktop:**
   - Найдите Docker Desktop в меню Пуск
   - Запустите приложение
   - Дождитесь запуска (появится зеленый индикатор внизу)

4. **Проверьте установку:**
   ```powershell
   # Откройте PowerShell и выполните:
   docker --version
   docker-compose --version
   ```

### Шаг 2: Создание конфигурации Zabbix

1. **Создайте папку для Zabbix:**
   ```powershell
   # Откройте PowerShell от имени администратора
   mkdir C:\zabbix
   cd C:\zabbix
   ```

2. **Создайте файл docker-compose.yml:**
   
   Откройте Блокнот и создайте файл `C:\zabbix\docker-compose.yml` со следующим содержимым:

   ```yaml
   version: '3.8'

   services:
     mysql:
       image: mysql:8.0
       container_name: zabbix-mysql
       restart: always
       environment:
         MYSQL_DATABASE: zabbix
         MYSQL_USER: zabbix
         MYSQL_PASSWORD: zabbix_password
         MYSQL_ROOT_PASSWORD: root_password
       volumes:
         - mysql-data:/var/lib/mysql
       networks:
         - zabbix-net
       command:
         - --character-set-server=utf8mb4
         - --collation-server=utf8mb4_bin

     zabbix-server:
       image: zabbix/zabbix-server-mysql:latest
       container_name: zabbix-server
       restart: always
       environment:
         DB_SERVER_HOST: mysql
         MYSQL_DATABASE: zabbix
         MYSQL_USER: zabbix
         MYSQL_PASSWORD: zabbix_password
         MYSQL_ROOT_PASSWORD: root_password
       ports:
         - "10051:10051"
       depends_on:
         - mysql
       networks:
         - zabbix-net

     zabbix-web:
       image: zabbix/zabbix-web-nginx-mysql:latest
       container_name: zabbix-web
       restart: always
       environment:
         DB_SERVER_HOST: mysql
         MYSQL_DATABASE: zabbix
         MYSQL_USER: zabbix
         MYSQL_PASSWORD: zabbix_password
         ZBX_SERVER_HOST: zabbix-server
         PHP_TZ: Europe/Moscow
       ports:
         - "8080:8080"
       depends_on:
         - mysql
         - zabbix-server
       networks:
         - zabbix-net

   volumes:
     mysql-data:

   networks:
     zabbix-net:
       driver: bridge
   ```

   **Важно:** Сохраните файл с кодировкой UTF-8!

3. **Запустите Zabbix:**
   ```powershell
   cd C:\zabbix
   docker-compose up -d
   ```

4. **Проверьте статус:**
   ```powershell
   docker-compose ps
   ```

   Вы должны увидеть 3 контейнера в статусе "Up":
   ```
   NAME            STATE
   zabbix-mysql    Up
   zabbix-server   Up
   zabbix-web      Up
   ```

5. **Дождитесь полной загрузки (2-3 минуты):**
   ```powershell
   # Смотрите логи
   docker-compose logs -f zabbix-server
   
   # Дождитесь сообщения:
   # "server #1 started [main process]"
   
   # Нажмите Ctrl+C для выхода из логов
   ```

6. **Откройте Zabbix в браузере:**
   ```
   http://localhost:8080
   ```

   **Учетные данные по умолчанию:**
   - Логин: `Admin`
   - Пароль: `zabbix`

### Шаг 3: Управление Zabbix

**Остановить Zabbix:**
```powershell
cd C:\zabbix
docker-compose stop
```

**Запустить Zabbix:**
```powershell
cd C:\zabbix
docker-compose start
```

**Перезапустить Zabbix:**
```powershell
cd C:\zabbix
docker-compose restart
```

**Удалить Zabbix (с сохранением данных):**
```powershell
cd C:\zabbix
docker-compose down
```

**Удалить Zabbix полностью (включая данные):**
```powershell
cd C:\zabbix
docker-compose down -v
```

**Посмотреть логи:**
```powershell
cd C:\zabbix
docker-compose logs -f
```

---

## 🔧 Установка вручную (Сложный способ)

Если Docker не подходит, можно установить Zabbix вручную.

### Шаг 1: Установка MySQL

1. **Скачайте MySQL:**
   - Перейдите на https://dev.mysql.com/downloads/installer/
   - Скачайте MySQL Installer (около 400 MB)

2. **Установите MySQL:**
   ```
   - Запустите установщик
   - Выберите "Developer Default"
   - Нажмите "Execute" для установки компонентов
   - Настройте MySQL Server:
     * Type: Development Computer
     * Port: 3306
     * Root Password: установите надежный пароль
   - Завершите установку
   ```

3. **Создайте базу данных для Zabbix:**
   ```sql
   # Откройте MySQL Command Line Client
   # Введите root пароль
   
   CREATE DATABASE zabbix CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;
   CREATE USER 'zabbix'@'localhost' IDENTIFIED BY 'zabbix_password';
   GRANT ALL PRIVILEGES ON zabbix.* TO 'zabbix'@'localhost';
   FLUSH PRIVILEGES;
   EXIT;
   ```

### Шаг 2: Установка Zabbix Server

1. **Скачайте Zabbix Server для Windows:**
   - Перейдите на https://www.zabbix.com/download
   - Выберите:
     * Zabbix version: 6.4 LTS
     * OS: Windows
     * Database: MySQL
   - Скачайте архив

2. **Распакуйте Zabbix:**
   ```
   - Создайте папку C:\zabbix
   - Распакуйте архив в C:\zabbix\server
   ```

3. **Импортируйте схему базы данных:**
   ```powershell
   cd "C:\Program Files\MySQL\MySQL Server 8.0\bin"
   
   # Импортируйте схему
   .\mysql.exe -uzabbix -pzabbix_password zabbix < C:\zabbix\server\database\mysql\schema.sql
   .\mysql.exe -uzabbix -pzabbix_password zabbix < C:\zabbix\server\database\mysql\images.sql
   .\mysql.exe -uzabbix -pzabbix_password zabbix < C:\zabbix\server\database\mysql\data.sql
   ```

4. **Настройте Zabbix Server:**
   
   Откройте файл `C:\zabbix\server\conf\zabbix_server.conf` в Блокноте:
   
   ```ini
   # Найдите и измените следующие параметры:
   
   DBHost=localhost
   DBName=zabbix
   DBUser=zabbix
   DBPassword=zabbix_password
   LogFile=C:\zabbix\server\zabbix_server.log
   ```

5. **Установите Zabbix Server как службу:**
   ```powershell
   # Откройте PowerShell от имени администратора
   cd C:\zabbix\server\bin
   
   # Установите службу
   .\zabbix_server.exe --config C:\zabbix\server\conf\zabbix_server.conf --install
   
   # Запустите службу
   net start "Zabbix Server"
   ```

### Шаг 3: Установка веб-интерфейса

1. **Установите XAMPP:**
   - Скачайте с https://www.apachefriends.org/
   - Установите XAMPP в `C:\xampp`
   - Запустите XAMPP Control Panel
   - Запустите Apache и MySQL

2. **Скопируйте веб-файлы Zabbix:**
   ```powershell
   # Скопируйте папку frontends/php в htdocs
   xcopy /E /I C:\zabbix\server\frontends\php C:\xampp\htdocs\zabbix
   ```

3. **Настройте PHP:**
   
   Откройте `C:\xampp\php\php.ini` и измените:
   ```ini
   max_execution_time = 300
   max_input_time = 300
   memory_limit = 128M
   post_max_size = 16M
   upload_max_filesize = 2M
   date.timezone = Europe/Moscow
   
   # Раскомментируйте (уберите ;):
   extension=bcmath
   extension=gd
   extension=mbstring
   extension=mysqli
   extension=sockets
   ```

4. **Перезапустите Apache:**
   - В XAMPP Control Panel нажмите "Stop" для Apache
   - Затем нажмите "Start"

5. **Откройте веб-установщик:**
   ```
   http://localhost/zabbix
   ```

6. **Следуйте мастеру установки:**
   ```
   1. Welcome - нажмите "Next step"
   2. Check of pre-requisites - все должно быть OK
   3. Configure DB connection:
      - Database type: MySQL
      - Database host: localhost
      - Database port: 3306
      - Database name: zabbix
      - User: zabbix
      - Password: zabbix_password
   4. Zabbix server details:
      - Host: localhost
      - Port: 10051
      - Name: Zabbix Server
   5. Pre-installation summary - проверьте настройки
   6. Install - дождитесь завершения
   7. Finish - готово!
   ```

7. **Войдите в систему:**
   ```
   http://localhost/zabbix
   
   Логин: Admin
   Пароль: zabbix
   ```

---

## 🖥️ Установка Zabbix Agent на Windows

Zabbix Agent нужен для мониторинга Windows компьютеров.

### Шаг 1: Скачивание агента

1. Перейдите на https://www.zabbix.com/download_agents
2. Выберите:
   - Version: 6.4 LTS
   - OS: Windows
   - Architecture: x64 (для 64-битной Windows)
3. Скачайте ZIP архив

### Шаг 2: Установка агента

1. **Распакуйте архив:**
   ```
   Создайте папку C:\zabbix-agent
   Распакуйте содержимое архива в эту папку
   ```

2. **Настройте агент:**
   
   Откройте `C:\zabbix-agent\conf\zabbix_agentd.conf` в Блокноте:
   
   ```ini
   # IP адрес вашего Zabbix Server
   Server=127.0.0.1
   
   # IP адрес для активных проверок
   ServerActive=127.0.0.1
   
   # Имя хоста (должно совпадать с именем в Zabbix)
   Hostname=MY-PC-01
   
   # Путь к логам
   LogFile=C:\zabbix-agent\zabbix_agentd.log
   ```

3. **Установите агент как службу:**
   ```powershell
   # Откройте PowerShell от имени администратора
   cd C:\zabbix-agent\bin
   
   # Установите службу
   .\zabbix_agentd.exe --config C:\zabbix-agent\conf\zabbix_agentd.conf --install
   
   # Запустите службу
   net start "Zabbix Agent"
   ```

4. **Проверьте статус:**
   ```powershell
   # Проверьте что служба запущена
   Get-Service "Zabbix Agent"
   
   # Должно быть: Status = Running
   ```

5. **Настройте Firewall:**
   ```powershell
   # Разрешите входящие подключения на порт 10050
   New-NetFirewallRule -DisplayName "Zabbix Agent" -Direction Inbound -LocalPort 10050 -Protocol TCP -Action Allow
   ```

### Шаг 3: Добавление хоста в Zabbix

1. Откройте веб-интерфейс Zabbix
2. Перейдите: **Configuration → Hosts**
3. Нажмите **Create host**
4. Заполните:
   ```
   Host name: MY-PC-01
   Visible name: Мой компьютер
   Groups: Windows servers (или создайте новую)
   
   Interfaces:
   - Type: Agent
   - IP address: 127.0.0.1 (или IP компьютера)
   - Port: 10050
   ```
5. Вкладка **Templates**:
   - Нажмите **Select**
   - Выберите **Windows by Zabbix agent**
   - Нажмите **Add**
6. Нажмите **Add** внизу страницы

### Шаг 4: Проверка работы

1. Подождите 1-2 минуты
2. Перейдите: **Monitoring → Latest data**
3. Выберите ваш хост
4. Должны появиться метрики (CPU, Memory, Disk)

---

## 🔗 Интеграция с NetVision Pro

### Шаг 1: Настройка .env.local

Откройте файл `.env.local` в корне проекта NetVision Pro:

```env
# Gemini API (опционально)
GEMINI_API_KEY=your_api_key

# Zabbix API Configuration
VITE_ZABBIX_URL=http://localhost:8080/api_jsonrpc.php
VITE_ZABBIX_USERNAME=Admin
VITE_ZABBIX_PASSWORD=zabbix
```

**Для Docker установки:**
```env
VITE_ZABBIX_URL=http://localhost:8080/api_jsonrpc.php
```

**Для ручной установки (XAMPP):**
```env
VITE_ZABBIX_URL=http://localhost/zabbix/api_jsonrpc.php
```

### Шаг 2: Перезапуск NetVision Pro

```bash
# Остановите приложение (Ctrl+C в терминале)
# Затем запустите снова:
npm run dev
```

### Шаг 3: Проверка подключения

1. Откройте NetVision Pro в браузере
2. Войдите в систему
3. Откройте консоль браузера (F12)
4. Проверьте логи:
   ```
   ✅ Подключено к Zabbix API
   ✅ Синхронизация с Zabbix завершена
   ```

### Шаг 4: Добавление устройства

1. В NetVision Pro перейдите на страницу устройств
2. Нажмите **"Добавить устройство"**
3. Заполните форму:
   ```
   Имя: Test-Device-01
   IP адрес: 192.168.1.100
   Тип: Коммутатор
   Местоположение: Офис
   ✅ Добавить в Zabbix
   ```
4. Нажмите **"Добавить устройство"**
5. Устройство автоматически создастся в Zabbix!

---

## 🔍 Решение проблем

### Проблема: Docker Desktop не запускается

**Решение:**
1. Убедитесь что включена виртуализация в BIOS
2. Включите WSL 2:
   ```powershell
   # Откройте PowerShell от имени администратора
   wsl --install
   wsl --set-default-version 2
   ```
3. Перезагрузите компьютер

### Проблема: "Cannot connect to Docker daemon"

**Решение:**
1. Запустите Docker Desktop
2. Дождитесь зеленого индикатора
3. Попробуйте снова

### Проблема: Порт 8080 занят

**Решение:**
1. Измените порт в `docker-compose.yml`:
   ```yaml
   ports:
     - "8081:8080"  # Вместо 8080:8080
   ```
2. Перезапустите:
   ```powershell
   docker-compose down
   docker-compose up -d
   ```
3. Откройте: `http://localhost:8081`

### Проблема: "Access denied for user 'zabbix'"

**Решение:**
1. Проверьте пароль в `docker-compose.yml`
2. Убедитесь что все пароли совпадают
3. Пересоздайте контейнеры:
   ```powershell
   docker-compose down -v
   docker-compose up -d
   ```

### Проблема: Zabbix Agent не подключается

**Решение:**
1. Проверьте что служба запущена:
   ```powershell
   Get-Service "Zabbix Agent"
   ```
2. Проверьте логи:
   ```
   C:\zabbix-agent\zabbix_agentd.log
   ```
3. Проверьте firewall:
   ```powershell
   Get-NetFirewallRule -DisplayName "Zabbix Agent"
   ```
4. Проверьте IP адрес в конфиге:
   ```
   Server=127.0.0.1  # Должен быть IP вашего Zabbix Server
   ```

### Проблема: NetVision Pro не подключается к Zabbix

**Решение:**
1. Проверьте URL в `.env.local`
2. Проверьте что Zabbix запущен
3. Проверьте логин/пароль
4. Откройте консоль браузера (F12) для деталей ошибки

### Проблема: "Zabbix server is not running"

**Решение для Docker:**
```powershell
docker-compose restart zabbix-server
docker-compose logs -f zabbix-server
```

**Решение для ручной установки:**
```powershell
net stop "Zabbix Server"
net start "Zabbix Server"
```

---

## 📚 Полезные команды

### Docker команды:

```powershell
# Посмотреть все контейнеры
docker ps -a

# Посмотреть логи конкретного контейнера
docker logs zabbix-server

# Зайти внутрь контейнера
docker exec -it zabbix-server bash

# Посмотреть использование ресурсов
docker stats

# Очистить неиспользуемые образы
docker system prune
```

### Zabbix Agent команды:

```powershell
# Проверить статус службы
Get-Service "Zabbix Agent"

# Остановить службу
net stop "Zabbix Agent"

# Запустить службу
net start "Zabbix Agent"

# Перезапустить службу
Restart-Service "Zabbix Agent"

# Удалить службу
sc delete "Zabbix Agent"
```

---

## 🎉 Готово!

Теперь у вас:
- ✅ Установлен Zabbix Server на Windows
- ✅ Настроен веб-интерфейс
- ✅ Установлен Zabbix Agent
- ✅ Настроена интеграция с NetVision Pro
- ✅ Работает автоматический мониторинг

### Следующие шаги:

1. **Измените пароль администратора:**
   - Administration → Users → Admin → Password

2. **Добавьте устройства для мониторинга:**
   - Через NetVision Pro (автоматически)
   - Или вручную в Zabbix

3. **Настройте уведомления:**
   - Administration → Media types
   - Настройте Email или Telegram

4. **Изучите шаблоны:**
   - Configuration → Templates
   - Найдите готовые шаблоны для вашего оборудования

---

## 📞 Поддержка

**Официальная документация:**
- https://www.zabbix.com/documentation/current/

**Форум:**
- https://www.zabbix.com/forum/

**Видео-уроки:**
- https://www.youtube.com/c/Zabbix

**Telegram чат (русскоязычный):**
- @zabbix_ru

---

**Удачного мониторинга! 🚀**
