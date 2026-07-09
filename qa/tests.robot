*** Settings ***
Library           RequestsLibrary
Library           Collections

*** Variables ***
${API_GATEWAY_URL}    http://localhost:3000
${TEST_USER}          testuser123
${TEST_PASSWORD}      password123

*** Test Cases ***
Test User Registration
    Create Session    api    ${API_GATEWAY_URL}
    ${data}=          Create Dictionary    username=${TEST_USER}    password=${TEST_PASSWORD}
    ${response}=      POST On Session    api    /auth/register    json=${data}    expected_status=any
    Run Keyword If    ${response.status_code} == 201    Log    User registered successfully
    Run Keyword If    ${response.status_code} == 400    Log    User already exists

Test User Login
    Create Session    api    ${API_GATEWAY_URL}
    ${data}=          Create Dictionary    username=${TEST_USER}    password=${TEST_PASSWORD}
    ${response}=      POST On Session    api    /auth/login    json=${data}
    Should Be Equal As Strings    ${response.status_code}    200
    ${token}=         Set Variable    ${response.json()['token']}
    Set Suite Variable    ${TOKEN}    ${token}

Test Add Report
    Create Session    api    ${API_GATEWAY_URL}
    ${headers}=       Create Dictionary    Authorization=Bearer ${TOKEN}
    ${data}=          Create Dictionary    title=Broken Lamp    description=Lamp on floor 2 is broken    latitude=1.234    longitude=5.678
    ${response}=      POST On Session    api    /api/reports    json=${data}    headers=${headers}
    Should Be Equal As Strings    ${response.status_code}    201
    ${report_id}=     Set Variable    ${response.json()['id']}
    Set Suite Variable    ${REPORT_ID}    ${report_id}

Test Add Report Input Validation
    Create Session    api    ${API_GATEWAY_URL}
    ${headers}=       Create Dictionary    Authorization=Bearer ${TOKEN}
    ${data}=          Create Dictionary    title=    description=
    ${response}=      POST On Session    api    /api/reports    json=${data}    headers=${headers}    expected_status=400
    Should Be Equal As Strings    ${response.status_code}    400

Test Delete Report
    Create Session    api    ${API_GATEWAY_URL}
    ${headers}=       Create Dictionary    Authorization=Bearer ${TOKEN}
    ${response}=      DELETE On Session    api    /api/reports/${REPORT_ID}    headers=${headers}
    Should Be Equal As Strings    ${response.status_code}    200
