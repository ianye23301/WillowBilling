#!/bin/bash

# Attempt to log in
curl -X POST -c cookies.txt -b cookies.txt 'https://mytools.gatewayedi.com/LogOn?ReturnUrl=%2fMFAuthentication' -d 'Username=AllHOTV&Password=Allanianstevenlawrence1!'

# Check the response
response=$(curl -s -c cookies.txt -b cookies.txt 'https://mytools.gatewayedi.com/LogOn?ReturnUrl=%2fMFAuthentication' -d 'Username=AllHOTV&Password=Allanianstevenlawrence1!')

# Success check
if [[ $response == *"<html><head><title>Object moved</title></head><body>"* ]]; then
    echo "Login successful"
else
    echo "Login failed"
    exit 1
fi

# Navigate to MFAuthentication page
curl -c cookies.txt -b cookies.txt "https://mytools.gatewayedi.com/MFAuthentication"

# Generate mobile OTP
curl -c cookies.txt -b cookies.txt "https://mytools.gatewayedi.com/MFAuthentication/GenerateMobileOTP"

# Verify auth code page
curl -c cookies.txt -b cookies.txt "https://mytools.gatewayedi.com/MFAuthentication/VerifyAuthCode"

# Replace 123456 with the actual OTP you receive
curl -X POST -c cookies.txt -b cookies.txt "https://mytools.gatewayedi.com/MFAuthentication/VerifyAuthCode" -d "AuthorizationCode=404206"