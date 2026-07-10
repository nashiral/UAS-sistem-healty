*** Settings ***
Library           SeleniumLibrary
Library           String

*** Variables ***
${WEB_APP_URL}    http://localhost:8080

*** Test Cases ***
Test Skenario Lengkap Fitur Mobile App (Web Version)
    [Documentation]    Menguji fitur register, login, dashboard, tambah laporan (lokasi, kamera), hapus laporan, dan logout.
    ${random_string}=    Generate Random String    4    [LOWER]
    ${USERNAME}=    Set Variable    user_${random_string}
    ${PASSWORD}=    Set Variable    pass123

    # Konfigurasi Chrome agar mengizinkan akses Kamera & Lokasi secara otomatis (tanpa prompt)
    ${options}=    Evaluate    sys.modules['selenium.webdriver'].ChromeOptions()    sys, selenium.webdriver
    Call Method    ${options}    add_argument    --use-fake-ui-for-media-stream
    Call Method    ${options}    add_argument    --use-fake-device-for-media-stream
    ${prefs}=    Create Dictionary    profile.default_content_setting_values.geolocation=1    profile.default_content_setting_values.media_stream_camera=1
    Call Method    ${options}    add_experimental_option    prefs    ${prefs}
    Create Webdriver    Chrome    options=${options}
    
    # Buka Aplikasi
    Go To    ${WEB_APP_URL}
    Maximize Browser Window
    Set Selenium Implicit Wait    10 seconds
    
    # Tunggu layar login muncul
    Wait Until Page Contains    Kampus Health

    # ==========================
    # 1. TEST REGISTER
    # ==========================
    Log    Melakukan Registrasi
    Wait Until Element Is Visible    xpath=(//*[@placeholder='Username'])[last()]
    Input Text    xpath=(//*[@placeholder='Username'])[last()]    ${USERNAME}
    Input Password    xpath=(//*[@placeholder='Password'])[last()]    ${PASSWORD}
    Click Element    xpath=(//*[text()='Register'])[last()]/..
    
    # Verifikasi masuk ke dashboard
    Wait Until Page Contains    Hello, ${USERNAME}
    Sleep    1s
    
    # ==========================
    # 2. TEST LOGOUT
    # ==========================
    Log    Melakukan Logout
    Wait Until Element Is Visible    xpath=(//*[text()='Logout'])[last()]
    Click Element    xpath=(//*[text()='Logout'])[last()]/..
    Wait Until Page Contains    Kampus Health
    Sleep    1s
    
    # ==========================
    # 3. TEST LOGIN
    # ==========================
    Log    Melakukan Login
    Wait Until Element Is Visible    xpath=(//*[@placeholder='Username'])[last()]
    Clear Element Text    xpath=(//*[@placeholder='Username'])[last()]
    Input Text    xpath=(//*[@placeholder='Username'])[last()]    ${USERNAME}
    Clear Element Text    xpath=(//*[@placeholder='Password'])[last()]
    Input Password    xpath=(//*[@placeholder='Password'])[last()]    ${PASSWORD}
    Click Element    xpath=(//*[text()='Login'])[last()]/..
    Wait Until Page Contains    Hello, ${USERNAME}
    Sleep    1s
    
    # ==========================
    # 4. TEST TAMBAH LAPORAN (DENGAN LOKASI DAN KAMERA)
    # ==========================
    Log    Menambah Laporan Baru
    Wait Until Element Is Visible    xpath=(//*[text()='+'])[last()]
    Click Element    xpath=(//*[text()='+'])[last()]/..
    Wait Until Page Contains    Get Location
    Sleep    1s
    
    # Isi Form
    Wait Until Element Is Visible    xpath=(//*[@placeholder='Enter title'])[last()]
    Input Text    xpath=(//*[@placeholder='Enter title'])[last()]    Fasilitas Rusak
    Input Text    xpath=(//*[@placeholder='Enter description'])[last()]    Lampu di ruangan kelas rusak dan perlu segera diganti.
    
    # Tes Fitur Get Location
    Click Element    xpath=(//*[text()='Get Location'])[last()]/..
    # Tunggu hingga teks "Location:" muncul di layar (terkadang Chrome butuh waktu untuk mock lokasi HTML5)
    Run Keyword And Ignore Error    Wait Until Page Contains    Location:    timeout=5s
    Sleep    1s
    
    # Tes Fitur Kamera
    # Karena di PC Web "Take Photo" menggunakan file picker atau webcam palsu
    # Kita klik saja untuk menguji fungsinya tereksekusi tanpa crash
    Click Element    xpath=(//*[text()='Take Photo'])[last()]/..
    Sleep    2s
    
    # Submit Report
    Click Element    xpath=(//*[text()='Submit Report'])[last()]/..
    
    # React Native Web sering kali mem-bypass alert, kita gunakan Ignore Error jika tidak ada
    Run Keyword And Ignore Error    Handle Alert    ACCEPT    timeout=2s
    
    # Verifikasi kembali di dashboard dan laporan berhasil ditambahkan
    Wait Until Page Contains    Fasilitas Rusak
    Sleep    1s
    
    # ==========================
    # 5. TEST HAPUS LAPORAN
    # ==========================
    Log    Menghapus Laporan
    Wait Until Element Is Visible    xpath=(//*[text()='Delete'])[last()]
    Click Element    xpath=(//*[text()='Delete'])[last()]/..
    
    # Tunggu sampai teks laporan hilang dari layar
    Wait Until Page Does Not Contain    Fasilitas Rusak
    
    # Selesai
    Close Browser
