/**
 * Real certificates for the practice shell, made with OpenSSL for names that exist only in this course.
 * The private keys were thrown away. `text` is what `openssl x509 -text` prints, and `print` is the SHA-256 fingerprint.
 */
export type Cert = { pem: string; text: string; print: string };

export const certs = {
  rootA: {
    pem: `-----BEGIN CERTIFICATE-----
MIICCTCCAY+gAwIBAgIUOQ4YFr5EGnprcL4VeaXr5IuTpewwCgYIKoZIzj0EAwMw
RDELMAkGA1UEBhMCTkwxFjAUBgNVBAoMDUhhcmJvdXIgVHJ1c3QxHTAbBgNVBAMM
FEhhcmJvdXIgVHJ1c3QgUm9vdCBBMB4XDTIwMDYwMTAwMDAwMFoXDTQwMDYwMTAw
MDAwMFowRDELMAkGA1UEBhMCTkwxFjAUBgNVBAoMDUhhcmJvdXIgVHJ1c3QxHTAb
BgNVBAMMFEhhcmJvdXIgVHJ1c3QgUm9vdCBBMHYwEAYHKoZIzj0CAQYFK4EEACID
YgAEcfulD1VO3KrYR6/2Ujbn1FwHTEFYy02r/pbVYJGApAyRKQhqZGdtbLu2WQqw
lPsbbKMPG320pJMDIdXtX4p2VTQ2PnoNg5F27alj6UBg/Dsa0O40ZpAWC9QoHUc/
o/aho0IwQDAPBgNVHRMBAf8EBTADAQH/MA4GA1UdDwEB/wQEAwIBBjAdBgNVHQ4E
FgQUEEjtdAwKOq7SQOQt1uSmc56m5WAwCgYIKoZIzj0EAwMDaAAwZQIwcv8Hgmd6
BJ/Mu0i7w7qHJjZLzJz9b/HeW/yhKHj/xmSjCHVbDacrK2PZCVOQFmW0AjEAzGzZ
gZjJdnpMyxTDqcYA2XgNHa59eUkItsCP9th9LDSpUU+JssMiGFcMZ1wEIwqQ
-----END CERTIFICATE-----
`,
    text: `Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            39:0e:18:16:be:44:1a:7a:6b:70:be:15:79:a5:eb:e4:8b:93:a5:ec
        Signature Algorithm: ecdsa-with-SHA384
        Issuer: C=NL, O=Harbour Trust, CN=Harbour Trust Root A
        Validity
            Not Before: Jun  1 00:00:00 2020 GMT
            Not After : Jun  1 00:00:00 2040 GMT
        Subject: C=NL, O=Harbour Trust, CN=Harbour Trust Root A
        Subject Public Key Info:
            Public Key Algorithm: id-ecPublicKey
                Public-Key: (384 bit)
                pub:
                    04:71:fb:a5:0f:55:4e:dc:aa:d8:47:af:f6:52:36:
                    e7:d4:5c:07:4c:41:58:cb:4d:ab:fe:96:d5:60:91:
                    80:a4:0c:91:29:08:6a:64:67:6d:6c:bb:b6:59:0a:
                    b0:94:fb:1b:6c:a3:0f:1b:7d:b4:a4:93:03:21:d5:
                    ed:5f:8a:76:55:34:36:3e:7a:0d:83:91:76:ed:a9:
                    63:e9:40:60:fc:3b:1a:d0:ee:34:66:90:16:0b:d4:
                    28:1d:47:3f:a3:f6:a1
                ASN1 OID: secp384r1
                NIST CURVE: P-384
        X509v3 extensions:
            X509v3 Basic Constraints: critical
                CA:TRUE
            X509v3 Key Usage: critical
                Certificate Sign, CRL Sign
            X509v3 Subject Key Identifier: 
                10:48:ED:74:0C:0A:3A:AE:D2:40:E4:2D:D6:E4:A6:73:9E:A6:E5:60
    Signature Algorithm: ecdsa-with-SHA384
    Signature Value:
        30:65:02:30:72:ff:07:82:67:7a:04:9f:cc:bb:48:bb:c3:ba:
        87:26:36:4b:cc:9c:fd:6f:f1:de:5b:fc:a1:28:78:ff:c6:64:
        a3:08:75:5b:0d:a7:2b:2b:63:d9:09:53:90:16:65:b4:02:31:
        00:cc:6c:d9:81:98:c9:76:7a:4c:cb:14:c3:a9:c6:00:d9:78:
        0d:1d:ae:7d:79:49:08:b6:c0:8f:f6:d8:7d:2c:34:a9:51:4f:
        89:b2:c3:22:18:57:0c:67:5c:04:23:0a:90
`,
    print: '17:81:BC:B5:A7:E0:45:E6:11:73:64:CE:41:B1:66:AC:A0:70:E2:21:15:7B:6F:D6:43:FA:67:E6:B0:F8:E6:42',
  },
  caE2: {
    pem: `-----BEGIN CERTIFICATE-----
MIICKDCCAa6gAwIBAgIUcEyplAJZ4aSCIQPiJ5gA3f5omDYwCgYIKoZIzj0EAwMw
RDELMAkGA1UEBhMCTkwxFjAUBgNVBAoMDUhhcmJvdXIgVHJ1c3QxHTAbBgNVBAMM
FEhhcmJvdXIgVHJ1c3QgUm9vdCBBMB4XDTI0MDMxMTAwMDAwMFoXDTI5MDMxMDIz
NTk1OVowRzELMAkGA1UEBhMCTkwxFjAUBgNVBAoMDUhhcmJvdXIgVHJ1c3QxIDAe
BgNVBAMMF0hhcmJvdXIgVHJ1c3QgVExTIENBIEUyMFkwEwYHKoZIzj0CAQYIKoZI
zj0DAQcDQgAE3TNuYxRVYoia6pkUi/R/C1oRPPG+ZyzQ1WaD2uY/BYv/VohTP/E8
yailrEKkaoaWJ9YS3MgpyTZ91M3bZxAayKN7MHkwEgYDVR0TAQH/BAgwBgEB/wIB
ADAOBgNVHQ8BAf8EBAMCAYYwEwYDVR0lBAwwCgYIKwYBBQUHAwEwHQYDVR0OBBYE
FMhj5yhsyNaQtXRQTi2yr4M41bLGMB8GA1UdIwQYMBaAFBBI7XQMCjqu0kDkLdbk
pnOepuVgMAoGCCqGSM49BAMDA2gAMGUCMQDkp3Mdm9an4DqtIGFelvDv4nNbGTl/
whVXgIetQ5ki4qlG+NnCW998M4xkz3QGhgMCMGr/dGkL8p6Cz30xCjIvaZ2Wa3mH
qMeEbf839kBK4y1WQpT4L4MGHOiYF6vdoMkixA==
-----END CERTIFICATE-----
`,
    text: `Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            70:4c:a9:94:02:59:e1:a4:82:21:03:e2:27:98:00:dd:fe:68:98:36
        Signature Algorithm: ecdsa-with-SHA384
        Issuer: C=NL, O=Harbour Trust, CN=Harbour Trust Root A
        Validity
            Not Before: Mar 11 00:00:00 2024 GMT
            Not After : Mar 10 23:59:59 2029 GMT
        Subject: C=NL, O=Harbour Trust, CN=Harbour Trust TLS CA E2
        Subject Public Key Info:
            Public Key Algorithm: id-ecPublicKey
                Public-Key: (256 bit)
                pub:
                    04:dd:33:6e:63:14:55:62:88:9a:ea:99:14:8b:f4:
                    7f:0b:5a:11:3c:f1:be:67:2c:d0:d5:66:83:da:e6:
                    3f:05:8b:ff:56:88:53:3f:f1:3c:c9:a8:a5:ac:42:
                    a4:6a:86:96:27:d6:12:dc:c8:29:c9:36:7d:d4:cd:
                    db:67:10:1a:c8
                ASN1 OID: prime256v1
                NIST CURVE: P-256
        X509v3 extensions:
            X509v3 Basic Constraints: critical
                CA:TRUE, pathlen:0
            X509v3 Key Usage: critical
                Digital Signature, Certificate Sign, CRL Sign
            X509v3 Extended Key Usage: 
                TLS Web Server Authentication
            X509v3 Subject Key Identifier: 
                C8:63:E7:28:6C:C8:D6:90:B5:74:50:4E:2D:B2:AF:83:38:D5:B2:C6
            X509v3 Authority Key Identifier: 
                10:48:ED:74:0C:0A:3A:AE:D2:40:E4:2D:D6:E4:A6:73:9E:A6:E5:60
    Signature Algorithm: ecdsa-with-SHA384
    Signature Value:
        30:65:02:31:00:e4:a7:73:1d:9b:d6:a7:e0:3a:ad:20:61:5e:
        96:f0:ef:e2:73:5b:19:39:7f:c2:15:57:80:87:ad:43:99:22:
        e2:a9:46:f8:d9:c2:5b:df:7c:33:8c:64:cf:74:06:86:03:02:
        30:6a:ff:74:69:0b:f2:9e:82:cf:7d:31:0a:32:2f:69:9d:96:
        6b:79:87:a8:c7:84:6d:ff:37:f6:40:4a:e3:2d:56:42:94:f8:
        2f:83:06:1c:e8:98:17:ab:dd:a0:c9:22:c4
`,
    print: '41:E2:09:5F:F8:B7:7B:1E:F1:6F:6E:A0:22:1A:36:8D:FF:DF:5E:B3:2D:17:C6:23:22:31:1A:14:43:C4:6E:F7',
  },
  caE5: {
    pem: `-----BEGIN CERTIFICATE-----
MIICRTCCAcugAwIBAgIUb/BPhQmdVYsQC0nNik0v0BQQDswwCgYIKoZIzj0EAwMw
RDELMAkGA1UEBhMCTkwxFjAUBgNVBAoMDUhhcmJvdXIgVHJ1c3QxHTAbBgNVBAMM
FEhhcmJvdXIgVHJ1c3QgUm9vdCBBMB4XDTI2MDYwMTAwMDAwMFoXDTMxMDUzMTIz
NTk1OVowRzELMAkGA1UEBhMCTkwxFjAUBgNVBAoMDUhhcmJvdXIgVHJ1c3QxIDAe
BgNVBAMMF0hhcmJvdXIgVHJ1c3QgVExTIENBIEU1MHYwEAYHKoZIzj0CAQYFK4EE
ACIDYgAED5idjtUWb13Swn54ZS1Dlo+eTm5a7tRG4ARwx1dKQ8V41QBw384gZSOH
YG+XirgEXw6OMdyr8uvVA9JHr5Hc6Ls7fC47kphxW7WUTS6ixV71aHq2rX3/mKNd
OphysOkwo3sweTASBgNVHRMBAf8ECDAGAQH/AgEAMA4GA1UdDwEB/wQEAwIBhjAT
BgNVHSUEDDAKBggrBgEFBQcDATAdBgNVHQ4EFgQU11JXsAttYIKl2cUG1uDylY2I
d1swHwYDVR0jBBgwFoAUEEjtdAwKOq7SQOQt1uSmc56m5WAwCgYIKoZIzj0EAwMD
aAAwZQIwMMo2j3J/LvELHwSPw6N5+l0IoBkgrpYaCzS2TbwnCRtNOt6iSMhnVI71
Gqi49E6EAjEAvCmqnyQZZ5FzF3GsWcQ3sm2FVBvvgHOTRcqpZnKXx/nP4p5pv2wG
K4S6mugjV+OF
-----END CERTIFICATE-----
`,
    text: `Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            6f:f0:4f:85:09:9d:55:8b:10:0b:49:cd:8a:4d:2f:d0:14:10:0e:cc
        Signature Algorithm: ecdsa-with-SHA384
        Issuer: C=NL, O=Harbour Trust, CN=Harbour Trust Root A
        Validity
            Not Before: Jun  1 00:00:00 2026 GMT
            Not After : May 31 23:59:59 2031 GMT
        Subject: C=NL, O=Harbour Trust, CN=Harbour Trust TLS CA E5
        Subject Public Key Info:
            Public Key Algorithm: id-ecPublicKey
                Public-Key: (384 bit)
                pub:
                    04:0f:98:9d:8e:d5:16:6f:5d:d2:c2:7e:78:65:2d:
                    43:96:8f:9e:4e:6e:5a:ee:d4:46:e0:04:70:c7:57:
                    4a:43:c5:78:d5:00:70:df:ce:20:65:23:87:60:6f:
                    97:8a:b8:04:5f:0e:8e:31:dc:ab:f2:eb:d5:03:d2:
                    47:af:91:dc:e8:bb:3b:7c:2e:3b:92:98:71:5b:b5:
                    94:4d:2e:a2:c5:5e:f5:68:7a:b6:ad:7d:ff:98:a3:
                    5d:3a:98:72:b0:e9:30
                ASN1 OID: secp384r1
                NIST CURVE: P-384
        X509v3 extensions:
            X509v3 Basic Constraints: critical
                CA:TRUE, pathlen:0
            X509v3 Key Usage: critical
                Digital Signature, Certificate Sign, CRL Sign
            X509v3 Extended Key Usage: 
                TLS Web Server Authentication
            X509v3 Subject Key Identifier: 
                D7:52:57:B0:0B:6D:60:82:A5:D9:C5:06:D6:E0:F2:95:8D:88:77:5B
            X509v3 Authority Key Identifier: 
                10:48:ED:74:0C:0A:3A:AE:D2:40:E4:2D:D6:E4:A6:73:9E:A6:E5:60
    Signature Algorithm: ecdsa-with-SHA384
    Signature Value:
        30:65:02:30:30:ca:36:8f:72:7f:2e:f1:0b:1f:04:8f:c3:a3:
        79:fa:5d:08:a0:19:20:ae:96:1a:0b:34:b6:4d:bc:27:09:1b:
        4d:3a:de:a2:48:c8:67:54:8e:f5:1a:a8:b8:f4:4e:84:02:31:
        00:bc:29:aa:9f:24:19:67:91:73:17:71:ac:59:c4:37:b2:6d:
        85:54:1b:ef:80:73:93:45:ca:a9:66:72:97:c7:f9:cf:e2:9e:
        69:bf:6c:06:2b:84:ba:9a:e8:23:57:e3:85
`,
    print: 'A0:C1:19:C6:76:CA:2A:A9:BC:A7:7B:0B:B0:EB:CC:5D:D0:9A:5C:38:54:12:FB:D3:F7:54:6E:A9:45:B6:AA:02',
  },
  lfRoot: {
    pem: `-----BEGIN CERTIFICATE-----
MIIFWDCCA0CgAwIBAgIUPQsT+pe4wuOCIG0da9JoMJ5uaPEwDQYJKoZIhvcNAQEL
BQAwRDEeMBwGA1UECgwVTGFudGVybmZpc2ggTG9naXN0aWNzMSIwIAYDVQQDDBlM
YW50ZXJuZmlzaCBJbnRlcm5hbCBSb290MB4XDTIzMDEwMjAwMDAwMFoXDTMzMDEw
MTIzNTk1OVowRDEeMBwGA1UECgwVTGFudGVybmZpc2ggTG9naXN0aWNzMSIwIAYD
VQQDDBlMYW50ZXJuZmlzaCBJbnRlcm5hbCBSb290MIICIjANBgkqhkiG9w0BAQEF
AAOCAg8AMIICCgKCAgEAqrAQ6P649H2Z0OavSOmnMryi+4J/Vk+BLb1XwDsaTr97
SJlJPFyp3pQEWpn+ikjIxVO/ZuE+Z/oyHfX0g0v55n0mx+Gtpc+mCE+6vcqQeQhP
CXiB9LfF6rrev4ufvdeLVbRteCJ4OH5nU4NsdAbCqbkTD6trl19hSH3n/5n+QXUx
5Z9GGCFsHjncjiBVqh/2FPDHcs+/iCQ/csLxuC86/SEyChI8yZHcbnEmirWZD2jT
F8NnJ7UJruT/0jdJmzcHwB4URAHXJi89MzPvQ+scBQG0El754YR2hP5sLndQozVd
xkmTMaKq6JnGFrWAyugk7JRg+TUB+1KvlkkWWtXVecADrzSdckQuDMvGYILCpL6L
hyRyzpJiChYtK3pXlR77AXWLDxplRSQpFnuBAiEYgoDn9Co/yotWfJ4EkWDMVcpC
zDcASHq1bmHFNToSSt0Ed1KwrDhAozBSPblFbbS3WDGbNbbG0yjxSkUCvfyULqe0
bplQDE3kmeQOgxkZPjNar6lK4qJmkA46yeKU3rC+m8Y4IcQvcY0D4evYX+ebWzhI
oJLotFv09S/0xmFiGLdtUVsZ6+/6BftjQV2lqAUtL6vS5Xxfu7LDswoHWlVqxUeP
4K9v4DeBBBQfFbT+hnaEZ1JEy/K1pRL/HQILXrfELEtJdqBvjmEI5J/7as0LEBEC
AwEAAaNCMEAwDwYDVR0TAQH/BAUwAwEB/zAOBgNVHQ8BAf8EBAMCAQYwHQYDVR0O
BBYEFKqw5watU8dtXc0fJNpwqnRtBn7fMA0GCSqGSIb3DQEBCwUAA4ICAQAka0DS
apRtM00A/60T+IFMun50AIs3giprQOA0OmlcyDj3oDE51Ln96cuNuJ5XiQJQzMem
HjSaxSrohqSNfujmueuk5AyeLq/s6QOyP3Mwl+NI6q7uKXAAFE1jgvre0v+J9wZB
cLPoL83Pnr1q7JlIJoGF5Wq8ph67pa6d6N8b6x1/7pRr5zBSrfjGQgbKBhkeKSAz
Ga+wjRKWyaG58tLs/+N+9BrNuiIIzL7TJhEd3Z3ZLFIACTI5Sc1AUfTFuwHDggKl
EOX6tfMq8XH9YuwCSHubdq08Q4sELOxK9pnjAiy3nNHquL9UiZL0F87jMZyM74FM
1TAsrKF6T5JlKCZzh42UjXmOhPNV0q797K8YB5Btf+Yw8ltmVCCqMpPC4A7sgUPe
x8KviV4iLaeW4Vbgd7ovKdBQRFnW76YjwdxSGhKnRtf6HgHoiWdyl+V/bEncs07Y
UlCaUqyav9rqKQq73ea1upxpxkj+RwdYzxn9SiLO2mWTqpyiFpepILKhkZgZA+8g
4gfGivGZNog0nLVfWw2o0RxofXQEPo5o6/FcN061EhITrknHHkZDYN6XIFA02+pL
wZU3BieAIl2Atb+ERCBrB3MdFPP19eB2Fz9QI0k0DM1I71otIc5gUaamvQnzEjZK
EuYt0IFSeLicf9mTjGg+XO14mRBo7JOmc+mkng==
-----END CERTIFICATE-----
`,
    text: `Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            3d:0b:13:fa:97:b8:c2:e3:82:20:6d:1d:6b:d2:68:30:9e:6e:68:f1
        Signature Algorithm: sha256WithRSAEncryption
        Issuer: O=Lanternfish Logistics, CN=Lanternfish Internal Root
        Validity
            Not Before: Jan  2 00:00:00 2023 GMT
            Not After : Jan  1 23:59:59 2033 GMT
        Subject: O=Lanternfish Logistics, CN=Lanternfish Internal Root
        Subject Public Key Info:
            Public Key Algorithm: rsaEncryption
                Public-Key: (4096 bit)
                Modulus:
                    00:aa:b0:10:e8:fe:b8:f4:7d:99:d0:e6:af:48:e9:
                    a7:32:bc:a2:fb:82:7f:56:4f:81:2d:bd:57:c0:3b:
                    1a:4e:bf:7b:48:99:49:3c:5c:a9:de:94:04:5a:99:
                    fe:8a:48:c8:c5:53:bf:66:e1:3e:67:fa:32:1d:f5:
                    f4:83:4b:f9:e6:7d:26:c7:e1:ad:a5:cf:a6:08:4f:
                    ba:bd:ca:90:79:08:4f:09:78:81:f4:b7:c5:ea:ba:
                    de:bf:8b:9f:bd:d7:8b:55:b4:6d:78:22:78:38:7e:
                    67:53:83:6c:74:06:c2:a9:b9:13:0f:ab:6b:97:5f:
                    61:48:7d:e7:ff:99:fe:41:75:31:e5:9f:46:18:21:
                    6c:1e:39:dc:8e:20:55:aa:1f:f6:14:f0:c7:72:cf:
                    bf:88:24:3f:72:c2:f1:b8:2f:3a:fd:21:32:0a:12:
                    3c:c9:91:dc:6e:71:26:8a:b5:99:0f:68:d3:17:c3:
                    67:27:b5:09:ae:e4:ff:d2:37:49:9b:37:07:c0:1e:
                    14:44:01:d7:26:2f:3d:33:33:ef:43:eb:1c:05:01:
                    b4:12:5e:f9:e1:84:76:84:fe:6c:2e:77:50:a3:35:
                    5d:c6:49:93:31:a2:aa:e8:99:c6:16:b5:80:ca:e8:
                    24:ec:94:60:f9:35:01:fb:52:af:96:49:16:5a:d5:
                    d5:79:c0:03:af:34:9d:72:44:2e:0c:cb:c6:60:82:
                    c2:a4:be:8b:87:24:72:ce:92:62:0a:16:2d:2b:7a:
                    57:95:1e:fb:01:75:8b:0f:1a:65:45:24:29:16:7b:
                    81:02:21:18:82:80:e7:f4:2a:3f:ca:8b:56:7c:9e:
                    04:91:60:cc:55:ca:42:cc:37:00:48:7a:b5:6e:61:
                    c5:35:3a:12:4a:dd:04:77:52:b0:ac:38:40:a3:30:
                    52:3d:b9:45:6d:b4:b7:58:31:9b:35:b6:c6:d3:28:
                    f1:4a:45:02:bd:fc:94:2e:a7:b4:6e:99:50:0c:4d:
                    e4:99:e4:0e:83:19:19:3e:33:5a:af:a9:4a:e2:a2:
                    66:90:0e:3a:c9:e2:94:de:b0:be:9b:c6:38:21:c4:
                    2f:71:8d:03:e1:eb:d8:5f:e7:9b:5b:38:48:a0:92:
                    e8:b4:5b:f4:f5:2f:f4:c6:61:62:18:b7:6d:51:5b:
                    19:eb:ef:fa:05:fb:63:41:5d:a5:a8:05:2d:2f:ab:
                    d2:e5:7c:5f:bb:b2:c3:b3:0a:07:5a:55:6a:c5:47:
                    8f:e0:af:6f:e0:37:81:04:14:1f:15:b4:fe:86:76:
                    84:67:52:44:cb:f2:b5:a5:12:ff:1d:02:0b:5e:b7:
                    c4:2c:4b:49:76:a0:6f:8e:61:08:e4:9f:fb:6a:cd:
                    0b:10:11
                Exponent: 65537 (0x10001)
        X509v3 extensions:
            X509v3 Basic Constraints: critical
                CA:TRUE
            X509v3 Key Usage: critical
                Certificate Sign, CRL Sign
            X509v3 Subject Key Identifier: 
                AA:B0:E7:06:AD:53:C7:6D:5D:CD:1F:24:DA:70:AA:74:6D:06:7E:DF
    Signature Algorithm: sha256WithRSAEncryption
    Signature Value:
        24:6b:40:d2:6a:94:6d:33:4d:00:ff:ad:13:f8:81:4c:ba:7e:
        74:00:8b:37:82:2a:6b:40:e0:34:3a:69:5c:c8:38:f7:a0:31:
        39:d4:b9:fd:e9:cb:8d:b8:9e:57:89:02:50:cc:c7:a6:1e:34:
        9a:c5:2a:e8:86:a4:8d:7e:e8:e6:b9:eb:a4:e4:0c:9e:2e:af:
        ec:e9:03:b2:3f:73:30:97:e3:48:ea:ae:ee:29:70:00:14:4d:
        63:82:fa:de:d2:ff:89:f7:06:41:70:b3:e8:2f:cd:cf:9e:bd:
        6a:ec:99:48:26:81:85:e5:6a:bc:a6:1e:bb:a5:ae:9d:e8:df:
        1b:eb:1d:7f:ee:94:6b:e7:30:52:ad:f8:c6:42:06:ca:06:19:
        1e:29:20:33:19:af:b0:8d:12:96:c9:a1:b9:f2:d2:ec:ff:e3:
        7e:f4:1a:cd:ba:22:08:cc:be:d3:26:11:1d:dd:9d:d9:2c:52:
        00:09:32:39:49:cd:40:51:f4:c5:bb:01:c3:82:02:a5:10:e5:
        fa:b5:f3:2a:f1:71:fd:62:ec:02:48:7b:9b:76:ad:3c:43:8b:
        04:2c:ec:4a:f6:99:e3:02:2c:b7:9c:d1:ea:b8:bf:54:89:92:
        f4:17:ce:e3:31:9c:8c:ef:81:4c:d5:30:2c:ac:a1:7a:4f:92:
        65:28:26:73:87:8d:94:8d:79:8e:84:f3:55:d2:ae:fd:ec:af:
        18:07:90:6d:7f:e6:30:f2:5b:66:54:20:aa:32:93:c2:e0:0e:
        ec:81:43:de:c7:c2:af:89:5e:22:2d:a7:96:e1:56:e0:77:ba:
        2f:29:d0:50:44:59:d6:ef:a6:23:c1:dc:52:1a:12:a7:46:d7:
        fa:1e:01:e8:89:67:72:97:e5:7f:6c:49:dc:b3:4e:d8:52:50:
        9a:52:ac:9a:bf:da:ea:29:0a:bb:dd:e6:b5:ba:9c:69:c6:48:
        fe:47:07:58:cf:19:fd:4a:22:ce:da:65:93:aa:9c:a2:16:97:
        a9:20:b2:a1:91:98:19:03:ef:20:e2:07:c6:8a:f1:99:36:88:
        34:9c:b5:5f:5b:0d:a8:d1:1c:68:7d:74:04:3e:8e:68:eb:f1:
        5c:37:4e:b5:12:12:13:ae:49:c7:1e:46:43:60:de:97:20:50:
        34:db:ea:4b:c1:95:37:06:27:80:22:5d:80:b5:bf:84:44:20:
        6b:07:73:1d:14:f3:f5:f5:e0:76:17:3f:50:23:49:34:0c:cd:
        48:ef:5a:2d:21:ce:60:51:a6:a6:bd:09:f3:12:36:4a:12:e6:
        2d:d0:81:52:78:b8:9c:7f:d9:93:8c:68:3e:5c:ed:78:99:10:
        68:ec:93:a6:73:e9:a4:9e
`,
    print: '00:59:FA:79:27:15:85:E4:0C:C3:F7:B0:F9:5B:3A:27:9E:3C:71:1B:4B:54:9A:FF:D5:8F:42:2F:AA:30:5C:B4',
  },
  portal: {
    pem: `-----BEGIN CERTIFICATE-----
MIICOjCCAeCgAwIBAgIUeOqsni7JatgwS2tQR6hX6V7N9zswCgYIKoZIzj0EAwIw
RzELMAkGA1UEBhMCTkwxFjAUBgNVBAoMDUhhcmJvdXIgVHJ1c3QxIDAeBgNVBAMM
F0hhcmJvdXIgVHJ1c3QgVExTIENBIEUyMB4XDTI3MDExMjA4MDAwMFoXDTI3MDQx
MjA3NTk1OVowJTEjMCEGA1UEAwwacG9ydGFsLmxhbnRlcm5maXNoLmV4YW1wbGUw
WTATBgcqhkjOPQIBBggqhkjOPQMBBwNCAAT2lRrOO7yAlktX49OgIQr6AfvR0VRa
+KU6RUwQy17uM4eoL+9qbQJjeqTcAAVq73s2ZedtQ8q6eFZ+l4o45xP6o4HLMIHI
MAwGA1UdEwEB/wQCMAAwDgYDVR0PAQH/BAQDAgeAMBMGA1UdJQQMMAoGCCsGAQUF
BwMBMB0GA1UdDgQWBBRZ9pwppD6vchEoyZYtFTNgxFOS+TAfBgNVHSMEGDAWgBTI
Y+cobMjWkLV0UE4tsq+DONWyxjBTBgNVHREETDBKghpwb3J0YWwubGFudGVybmZp
c2guZXhhbXBsZYIXd3d3LmxhbnRlcm5maXNoLmV4YW1wbGWCE2xhbnRlcm5maXNo
LmV4YW1wbGUwCgYIKoZIzj0EAwIDSAAwRQIge45kD78Cz1ZqjBKntyVwT0N+cPGz
Rww5D403Y/9JB0ICIQCU2lQ33myAfFlrBqsgQ1kD1zkPvWDhKORT2hM4zHfSrA==
-----END CERTIFICATE-----
`,
    text: `Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            78:ea:ac:9e:2e:c9:6a:d8:30:4b:6b:50:47:a8:57:e9:5e:cd:f7:3b
        Signature Algorithm: ecdsa-with-SHA256
        Issuer: C=NL, O=Harbour Trust, CN=Harbour Trust TLS CA E2
        Validity
            Not Before: Jan 12 08:00:00 2027 GMT
            Not After : Apr 12 07:59:59 2027 GMT
        Subject: CN=portal.lanternfish.example
        Subject Public Key Info:
            Public Key Algorithm: id-ecPublicKey
                Public-Key: (256 bit)
                pub:
                    04:f6:95:1a:ce:3b:bc:80:96:4b:57:e3:d3:a0:21:
                    0a:fa:01:fb:d1:d1:54:5a:f8:a5:3a:45:4c:10:cb:
                    5e:ee:33:87:a8:2f:ef:6a:6d:02:63:7a:a4:dc:00:
                    05:6a:ef:7b:36:65:e7:6d:43:ca:ba:78:56:7e:97:
                    8a:38:e7:13:fa
                ASN1 OID: prime256v1
                NIST CURVE: P-256
        X509v3 extensions:
            X509v3 Basic Constraints: critical
                CA:FALSE
            X509v3 Key Usage: critical
                Digital Signature
            X509v3 Extended Key Usage: 
                TLS Web Server Authentication
            X509v3 Subject Key Identifier: 
                59:F6:9C:29:A4:3E:AF:72:11:28:C9:96:2D:15:33:60:C4:53:92:F9
            X509v3 Authority Key Identifier: 
                C8:63:E7:28:6C:C8:D6:90:B5:74:50:4E:2D:B2:AF:83:38:D5:B2:C6
            X509v3 Subject Alternative Name: 
                DNS:portal.lanternfish.example, DNS:www.lanternfish.example, DNS:lanternfish.example
    Signature Algorithm: ecdsa-with-SHA256
    Signature Value:
        30:45:02:20:7b:8e:64:0f:bf:02:cf:56:6a:8c:12:a7:b7:25:
        70:4f:43:7e:70:f1:b3:47:0c:39:0f:8d:37:63:ff:49:07:42:
        02:21:00:94:da:54:37:de:6c:80:7c:59:6b:06:ab:20:43:59:
        03:d7:39:0f:bd:60:e1:28:e4:53:da:13:38:cc:77:d2:ac
`,
    print: '72:0E:EF:99:7A:FA:7C:51:D0:24:C4:1C:80:2D:2E:A7:25:02:11:C2:1D:31:98:E8:B9:0F:AF:D4:B0:6A:F5:75',
  },
  portalNew: {
    pem: `-----BEGIN CERTIFICATE-----
MIICeDCCAf2gAwIBAgIUK3oWXVnPStCmjSw4zUResKl5AX8wCgYIKoZIzj0EAwMw
RzELMAkGA1UEBhMCTkwxFjAUBgNVBAoMDUhhcmJvdXIgVHJ1c3QxIDAeBgNVBAMM
F0hhcmJvdXIgVHJ1c3QgVExTIENBIEU1MB4XDTI3MDMxMTA5MDAwMFoXDTI3MDYw
OTA4NTk1OVowJTEjMCEGA1UEAwwacG9ydGFsLmxhbnRlcm5maXNoLmV4YW1wbGUw
djAQBgcqhkjOPQIBBgUrgQQAIgNiAASfTOg4+V3mpi8v8qsBMq3LBrSaZPe/OtBA
itL2z8VdiGeUoNCr33kMf2ZfdMhXYIGAYhzNc9vgQ+BUc6sHPhmyffOlUjpUJU8q
xU+3+tbVpWKU7YB/cnNhD8pTvRLjo/ajgcswgcgwDAYDVR0TAQH/BAIwADAOBgNV
HQ8BAf8EBAMCB4AwEwYDVR0lBAwwCgYIKwYBBQUHAwEwHQYDVR0OBBYEFL57yxX1
UlDdtf3v0yb4/Ks38pPGMB8GA1UdIwQYMBaAFNdSV7ALbWCCpdnFBtbg8pWNiHdb
MFMGA1UdEQRMMEqCGnBvcnRhbC5sYW50ZXJuZmlzaC5leGFtcGxlghd3d3cubGFu
dGVybmZpc2guZXhhbXBsZYITbGFudGVybmZpc2guZXhhbXBsZTAKBggqhkjOPQQD
AwNpADBmAjEAnyoYeWCZUNrxhFkOv/0KF+HeZXBHk5VxT8urhORqjyn28ZInXV/i
w8FUnb0pa2l3AjEA9A6t0tOkqgyKtF7JM1ZQmtfTsLI7xk7VD8A16DfaDRJpNYED
nK9CBpHK0Ol3FL12
-----END CERTIFICATE-----
`,
    text: `Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            2b:7a:16:5d:59:cf:4a:d0:a6:8d:2c:38:cd:44:5e:b0:a9:79:01:7f
        Signature Algorithm: ecdsa-with-SHA384
        Issuer: C=NL, O=Harbour Trust, CN=Harbour Trust TLS CA E5
        Validity
            Not Before: Mar 11 09:00:00 2027 GMT
            Not After : Jun  9 08:59:59 2027 GMT
        Subject: CN=portal.lanternfish.example
        Subject Public Key Info:
            Public Key Algorithm: id-ecPublicKey
                Public-Key: (384 bit)
                pub:
                    04:9f:4c:e8:38:f9:5d:e6:a6:2f:2f:f2:ab:01:32:
                    ad:cb:06:b4:9a:64:f7:bf:3a:d0:40:8a:d2:f6:cf:
                    c5:5d:88:67:94:a0:d0:ab:df:79:0c:7f:66:5f:74:
                    c8:57:60:81:80:62:1c:cd:73:db:e0:43:e0:54:73:
                    ab:07:3e:19:b2:7d:f3:a5:52:3a:54:25:4f:2a:c5:
                    4f:b7:fa:d6:d5:a5:62:94:ed:80:7f:72:73:61:0f:
                    ca:53:bd:12:e3:a3:f6
                ASN1 OID: secp384r1
                NIST CURVE: P-384
        X509v3 extensions:
            X509v3 Basic Constraints: critical
                CA:FALSE
            X509v3 Key Usage: critical
                Digital Signature
            X509v3 Extended Key Usage: 
                TLS Web Server Authentication
            X509v3 Subject Key Identifier: 
                BE:7B:CB:15:F5:52:50:DD:B5:FD:EF:D3:26:F8:FC:AB:37:F2:93:C6
            X509v3 Authority Key Identifier: 
                D7:52:57:B0:0B:6D:60:82:A5:D9:C5:06:D6:E0:F2:95:8D:88:77:5B
            X509v3 Subject Alternative Name: 
                DNS:portal.lanternfish.example, DNS:www.lanternfish.example, DNS:lanternfish.example
    Signature Algorithm: ecdsa-with-SHA384
    Signature Value:
        30:66:02:31:00:9f:2a:18:79:60:99:50:da:f1:84:59:0e:bf:
        fd:0a:17:e1:de:65:70:47:93:95:71:4f:cb:ab:84:e4:6a:8f:
        29:f6:f1:92:27:5d:5f:e2:c3:c1:54:9d:bd:29:6b:69:77:02:
        31:00:f4:0e:ad:d2:d3:a4:aa:0c:8a:b4:5e:c9:33:56:50:9a:
        d7:d3:b0:b2:3b:c6:4e:d5:0f:c0:35:e8:37:da:0d:12:69:35:
        81:03:9c:af:42:06:91:ca:d0:e9:77:14:bd:76
`,
    print: '41:3C:74:70:84:86:F7:1B:77:12:1F:EA:74:1F:C9:E9:B8:6D:ED:A3:5C:D3:A5:4F:B4:83:86:C5:C6:BD:51:D9',
  },
  tracking: {
    pem: `-----BEGIN CERTIFICATE-----
MIIC+zCCAoGgAwIBAgIUaEqr5aGKdTOMU229J9fwlZl2xnAwCgYIKoZIzj0EAwMw
RzELMAkGA1UEBhMCTkwxFjAUBgNVBAoMDUhhcmJvdXIgVHJ1c3QxIDAeBgNVBAMM
F0hhcmJvdXIgVHJ1c3QgVExTIENBIEU1MB4XDTI2MTIwNDAwMDAwMFoXDTI3MDMw
MzIzNTk1OVowJzElMCMGA1UEAwwcdHJhY2tpbmcubGFudGVybmZpc2guZXhhbXBs
ZTCCASIwDQYJKoZIhvcNAQEBBQADggEPADCCAQoCggEBAKQVM45+P5jXDW4CKnQe
I+GAkiPraiO0Zth18AubgtAV3tQXBin8BiCeg8zpvM5yTM2Upm+IoNEoil+kF6+r
LvcYzDxD1W/cNxx8q/8UTvlSMtAfzFfRQUTjlLb4zterQvciSkoDcqyoPXw0ejSs
iU3ajKV9zrClEYv1nGB+SBN65zgrlkPDv15D78p9MKD3X67cLn3mJO5vSRFvQaF5
rFsOpLRHckSrWGijfLwItGN2o2wws/reZ+/LVvTa6ar7Ar0jXgL5kG85mSk4/YVR
88JJUDRx21czu0JJNDFXGUvBIYN5uUOPo+RGjlBTLID2n+C74QAuGOQX+dezx5fT
Wb8CAwEAAaOBnzCBnDAMBgNVHRMBAf8EAjAAMA4GA1UdDwEB/wQEAwIHgDATBgNV
HSUEDDAKBggrBgEFBQcDATAdBgNVHQ4EFgQURKrCkHgGQXYro/pJ7ZeH1gAjKwQw
HwYDVR0jBBgwFoAU11JXsAttYIKl2cUG1uDylY2Id1swJwYDVR0RBCAwHoIcdHJh
Y2tpbmcubGFudGVybmZpc2guZXhhbXBsZTAKBggqhkjOPQQDAwNoADBlAjBMg+gQ
/HTawKlzzgigSpTKQvWhgOdSf+TDDAs1pDkJZ7BH4MWk2jB1jzajili/pQoCMQDE
qo+SeNuHCysDf+Tyj8AFVSyG3HW4cEbSXAgqHEbKclukSai0p85aOo0Yb2IhKbc=
-----END CERTIFICATE-----
`,
    text: `Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            68:4a:ab:e5:a1:8a:75:33:8c:53:6d:bd:27:d7:f0:95:99:76:c6:70
        Signature Algorithm: ecdsa-with-SHA384
        Issuer: C=NL, O=Harbour Trust, CN=Harbour Trust TLS CA E5
        Validity
            Not Before: Dec  4 00:00:00 2026 GMT
            Not After : Mar  3 23:59:59 2027 GMT
        Subject: CN=tracking.lanternfish.example
        Subject Public Key Info:
            Public Key Algorithm: rsaEncryption
                Public-Key: (2048 bit)
                Modulus:
                    00:a4:15:33:8e:7e:3f:98:d7:0d:6e:02:2a:74:1e:
                    23:e1:80:92:23:eb:6a:23:b4:66:d8:75:f0:0b:9b:
                    82:d0:15:de:d4:17:06:29:fc:06:20:9e:83:cc:e9:
                    bc:ce:72:4c:cd:94:a6:6f:88:a0:d1:28:8a:5f:a4:
                    17:af:ab:2e:f7:18:cc:3c:43:d5:6f:dc:37:1c:7c:
                    ab:ff:14:4e:f9:52:32:d0:1f:cc:57:d1:41:44:e3:
                    94:b6:f8:ce:d7:ab:42:f7:22:4a:4a:03:72:ac:a8:
                    3d:7c:34:7a:34:ac:89:4d:da:8c:a5:7d:ce:b0:a5:
                    11:8b:f5:9c:60:7e:48:13:7a:e7:38:2b:96:43:c3:
                    bf:5e:43:ef:ca:7d:30:a0:f7:5f:ae:dc:2e:7d:e6:
                    24:ee:6f:49:11:6f:41:a1:79:ac:5b:0e:a4:b4:47:
                    72:44:ab:58:68:a3:7c:bc:08:b4:63:76:a3:6c:30:
                    b3:fa:de:67:ef:cb:56:f4:da:e9:aa:fb:02:bd:23:
                    5e:02:f9:90:6f:39:99:29:38:fd:85:51:f3:c2:49:
                    50:34:71:db:57:33:bb:42:49:34:31:57:19:4b:c1:
                    21:83:79:b9:43:8f:a3:e4:46:8e:50:53:2c:80:f6:
                    9f:e0:bb:e1:00:2e:18:e4:17:f9:d7:b3:c7:97:d3:
                    59:bf
                Exponent: 65537 (0x10001)
        X509v3 extensions:
            X509v3 Basic Constraints: critical
                CA:FALSE
            X509v3 Key Usage: critical
                Digital Signature
            X509v3 Extended Key Usage: 
                TLS Web Server Authentication
            X509v3 Subject Key Identifier: 
                44:AA:C2:90:78:06:41:76:2B:A3:FA:49:ED:97:87:D6:00:23:2B:04
            X509v3 Authority Key Identifier: 
                D7:52:57:B0:0B:6D:60:82:A5:D9:C5:06:D6:E0:F2:95:8D:88:77:5B
            X509v3 Subject Alternative Name: 
                DNS:tracking.lanternfish.example
    Signature Algorithm: ecdsa-with-SHA384
    Signature Value:
        30:65:02:30:4c:83:e8:10:fc:74:da:c0:a9:73:ce:08:a0:4a:
        94:ca:42:f5:a1:80:e7:52:7f:e4:c3:0c:0b:35:a4:39:09:67:
        b0:47:e0:c5:a4:da:30:75:8f:36:a3:8a:58:bf:a5:0a:02:31:
        00:c4:aa:8f:92:78:db:87:0b:2b:03:7f:e4:f2:8f:c0:05:55:
        2c:86:dc:75:b8:70:46:d2:5c:08:2a:1c:46:ca:72:5b:a4:49:
        a8:b4:a7:ce:5a:3a:8d:18:6f:62:21:29:b7
`,
    print: 'C2:2F:81:84:51:EA:38:21:9F:C3:4E:7C:47:FA:12:69:39:CC:4B:A9:54:A8:2F:9B:F5:10:25:31:D5:7D:48:EC',
  },
  trackingNew: {
    pem: `-----BEGIN CERTIFICATE-----
MIIC+zCCAoGgAwIBAgIUcl5VBkcWKZrKtC1+Vp+CAh7VXuMwCgYIKoZIzj0EAwMw
RzELMAkGA1UEBhMCTkwxFjAUBgNVBAoMDUhhcmJvdXIgVHJ1c3QxIDAeBgNVBAMM
F0hhcmJvdXIgVHJ1c3QgVExTIENBIEU1MB4XDTI3MDMwNDA5MDAwMFoXDTI3MDYw
MjA4NTk1OVowJzElMCMGA1UEAwwcdHJhY2tpbmcubGFudGVybmZpc2guZXhhbXBs
ZTCCASIwDQYJKoZIhvcNAQEBBQADggEPADCCAQoCggEBAMJ4/yIpmBs3Uz9xSiZs
imeohYLX+nmAWUUofkP/t2GrbbOK1MsbciSfSWjM4buIdF5H8LQ7Fd9DTdw/G++c
b4MT4r4HHDkQXiDdKHYnLZ8ZHpOljIY6SXfffX4qxYhDVhUZaJl4pQVZOmuEynU/
ByXzmzbqJUUsbpgwpC+DmrVhK1fsKICoWJyNSM24h9gF2y77qZX6SLlRjy6QiFRI
HJsDdxHf6S6jbpv06VSwXZbozaTz4ICJud7yVwFKTO9SxeDNoF18DrWkbcDEuyxK
apgVtgplAdrdoTFknVc+lV+6l2AJiNSKWvGxuVNk8HeEMvjo0ZuSTyOhB/eI5TNv
UtsCAwEAAaOBnzCBnDAMBgNVHRMBAf8EAjAAMA4GA1UdDwEB/wQEAwIHgDATBgNV
HSUEDDAKBggrBgEFBQcDATAdBgNVHQ4EFgQUEa0xoyth8YcvNEp2gnhIYrihJI8w
HwYDVR0jBBgwFoAU11JXsAttYIKl2cUG1uDylY2Id1swJwYDVR0RBCAwHoIcdHJh
Y2tpbmcubGFudGVybmZpc2guZXhhbXBsZTAKBggqhkjOPQQDAwNoADBlAjEA3lV+
kD4PIg/xYpDaoaDFck/95NA4UH6FvfY5Evn0EkmitGhK27LPsG2k6pgVPjHHAjBj
/JdwYO1x1rkXg+2BiLG1PuV81O+fc3/7O5WKycUPylRcbVuDPWXQmYhocnB9NzQ=
-----END CERTIFICATE-----
`,
    text: `Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            72:5e:55:06:47:16:29:9a:ca:b4:2d:7e:56:9f:82:02:1e:d5:5e:e3
        Signature Algorithm: ecdsa-with-SHA384
        Issuer: C=NL, O=Harbour Trust, CN=Harbour Trust TLS CA E5
        Validity
            Not Before: Mar  4 09:00:00 2027 GMT
            Not After : Jun  2 08:59:59 2027 GMT
        Subject: CN=tracking.lanternfish.example
        Subject Public Key Info:
            Public Key Algorithm: rsaEncryption
                Public-Key: (2048 bit)
                Modulus:
                    00:c2:78:ff:22:29:98:1b:37:53:3f:71:4a:26:6c:
                    8a:67:a8:85:82:d7:fa:79:80:59:45:28:7e:43:ff:
                    b7:61:ab:6d:b3:8a:d4:cb:1b:72:24:9f:49:68:cc:
                    e1:bb:88:74:5e:47:f0:b4:3b:15:df:43:4d:dc:3f:
                    1b:ef:9c:6f:83:13:e2:be:07:1c:39:10:5e:20:dd:
                    28:76:27:2d:9f:19:1e:93:a5:8c:86:3a:49:77:df:
                    7d:7e:2a:c5:88:43:56:15:19:68:99:78:a5:05:59:
                    3a:6b:84:ca:75:3f:07:25:f3:9b:36:ea:25:45:2c:
                    6e:98:30:a4:2f:83:9a:b5:61:2b:57:ec:28:80:a8:
                    58:9c:8d:48:cd:b8:87:d8:05:db:2e:fb:a9:95:fa:
                    48:b9:51:8f:2e:90:88:54:48:1c:9b:03:77:11:df:
                    e9:2e:a3:6e:9b:f4:e9:54:b0:5d:96:e8:cd:a4:f3:
                    e0:80:89:b9:de:f2:57:01:4a:4c:ef:52:c5:e0:cd:
                    a0:5d:7c:0e:b5:a4:6d:c0:c4:bb:2c:4a:6a:98:15:
                    b6:0a:65:01:da:dd:a1:31:64:9d:57:3e:95:5f:ba:
                    97:60:09:88:d4:8a:5a:f1:b1:b9:53:64:f0:77:84:
                    32:f8:e8:d1:9b:92:4f:23:a1:07:f7:88:e5:33:6f:
                    52:db
                Exponent: 65537 (0x10001)
        X509v3 extensions:
            X509v3 Basic Constraints: critical
                CA:FALSE
            X509v3 Key Usage: critical
                Digital Signature
            X509v3 Extended Key Usage: 
                TLS Web Server Authentication
            X509v3 Subject Key Identifier: 
                11:AD:31:A3:2B:61:F1:87:2F:34:4A:76:82:78:48:62:B8:A1:24:8F
            X509v3 Authority Key Identifier: 
                D7:52:57:B0:0B:6D:60:82:A5:D9:C5:06:D6:E0:F2:95:8D:88:77:5B
            X509v3 Subject Alternative Name: 
                DNS:tracking.lanternfish.example
    Signature Algorithm: ecdsa-with-SHA384
    Signature Value:
        30:65:02:31:00:de:55:7e:90:3e:0f:22:0f:f1:62:90:da:a1:
        a0:c5:72:4f:fd:e4:d0:38:50:7e:85:bd:f6:39:12:f9:f4:12:
        49:a2:b4:68:4a:db:b2:cf:b0:6d:a4:ea:98:15:3e:31:c7:02:
        30:63:fc:97:70:60:ed:71:d6:b9:17:83:ed:81:88:b1:b5:3e:
        e5:7c:d4:ef:9f:73:7f:fb:3b:95:8a:c9:c5:0f:ca:54:5c:6d:
        5b:83:3d:65:d0:99:88:68:72:70:7d:37:34
`,
    print: '12:D1:C0:D0:6B:92:12:3A:B3:6E:CD:7A:FB:CA:DC:3E:48:68:E1:A8:25:B7:45:49:24:6C:9D:B4:88:73:1E:12',
  },
  login: {
    pem: `-----BEGIN CERTIFICATE-----
MIICFzCCAb6gAwIBAgIUZCNYqXNsun9YpsX3hn/+5odv59IwCgYIKoZIzj0EAwIw
RzELMAkGA1UEBhMCTkwxFjAUBgNVBAoMDUhhcmJvdXIgVHJ1c3QxIDAeBgNVBAMM
F0hhcmJvdXIgVHJ1c3QgVExTIENBIEUyMB4XDTI3MDMwMzExMDAwMFoXDTI3MDYw
MTEwNTk1OVowKzEpMCcGA1UEAwwgcG9ydGFsLmxhbnRlcm5maXNoLWxvZ2luLmV4
YW1wbGUwWTATBgcqhkjOPQIBBggqhkjOPQMBBwNCAATv1vrpwVOo4guQB4eYIuiv
m8oXpS9UovNMRIoBJR8MfdO3nhelGGmsurCjxXiKE0eGlasQ/RIpgJ51LylNarIo
o4GjMIGgMAwGA1UdEwEB/wQCMAAwDgYDVR0PAQH/BAQDAgeAMBMGA1UdJQQMMAoG
CCsGAQUFBwMBMB0GA1UdDgQWBBT/9Zo+IUj+Hklb0CI16YVaa7NL2jAfBgNVHSME
GDAWgBTIY+cobMjWkLV0UE4tsq+DONWyxjArBgNVHREEJDAigiBwb3J0YWwubGFu
dGVybmZpc2gtbG9naW4uZXhhbXBsZTAKBggqhkjOPQQDAgNHADBEAiAXcxqG4JN6
RgVvQekJuE7WME1ZTKBwMIg8ecIg7z1tlQIgMaPys8zJZHwjSk/MOSHyfzo0E3yU
96q3ws62Tcn5A1k=
-----END CERTIFICATE-----
`,
    text: `Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            64:23:58:a9:73:6c:ba:7f:58:a6:c5:f7:86:7f:fe:e6:87:6f:e7:d2
        Signature Algorithm: ecdsa-with-SHA256
        Issuer: C=NL, O=Harbour Trust, CN=Harbour Trust TLS CA E2
        Validity
            Not Before: Mar  3 11:00:00 2027 GMT
            Not After : Jun  1 10:59:59 2027 GMT
        Subject: CN=portal.lanternfish-login.example
        Subject Public Key Info:
            Public Key Algorithm: id-ecPublicKey
                Public-Key: (256 bit)
                pub:
                    04:ef:d6:fa:e9:c1:53:a8:e2:0b:90:07:87:98:22:
                    e8:af:9b:ca:17:a5:2f:54:a2:f3:4c:44:8a:01:25:
                    1f:0c:7d:d3:b7:9e:17:a5:18:69:ac:ba:b0:a3:c5:
                    78:8a:13:47:86:95:ab:10:fd:12:29:80:9e:75:2f:
                    29:4d:6a:b2:28
                ASN1 OID: prime256v1
                NIST CURVE: P-256
        X509v3 extensions:
            X509v3 Basic Constraints: critical
                CA:FALSE
            X509v3 Key Usage: critical
                Digital Signature
            X509v3 Extended Key Usage: 
                TLS Web Server Authentication
            X509v3 Subject Key Identifier: 
                FF:F5:9A:3E:21:48:FE:1E:49:5B:D0:22:35:E9:85:5A:6B:B3:4B:DA
            X509v3 Authority Key Identifier: 
                C8:63:E7:28:6C:C8:D6:90:B5:74:50:4E:2D:B2:AF:83:38:D5:B2:C6
            X509v3 Subject Alternative Name: 
                DNS:portal.lanternfish-login.example
    Signature Algorithm: ecdsa-with-SHA256
    Signature Value:
        30:44:02:20:17:73:1a:86:e0:93:7a:46:05:6f:41:e9:09:b8:
        4e:d6:30:4d:59:4c:a0:70:30:88:3c:79:c2:20:ef:3d:6d:95:
        02:20:31:a3:f2:b3:cc:c9:64:7c:23:4a:4f:cc:39:21:f2:7f:
        3a:34:13:7c:94:f7:aa:b7:c2:ce:b6:4d:c9:f9:03:59
`,
    print: '95:28:37:D2:B0:C8:57:ED:DB:41:9E:C2:F8:4F:C9:2F:6F:46:D9:1B:ED:59:02:60:74:FB:44:3C:21:30:3D:61',
  },
  invoices: {
    pem: `-----BEGIN CERTIFICATE-----
MIIDUzCCAjugAwIBAgIUI//QT51vLGflDvnQk3OHNbxmD2AwDQYJKoZIhvcNAQEL
BQAwJTEjMCEGA1UEAwwacG9ydGFsLmxhbnRlcm5maXNoLmV4YW1wbGUwHhcNMjcw
MzAyMDAwMDAwWhcNMjgwMzAxMjM1OTU5WjAlMSMwIQYDVQQDDBpwb3J0YWwubGFu
dGVybmZpc2guZXhhbXBsZTCCASIwDQYJKoZIhvcNAQEBBQADggEPADCCAQoCggEB
AKiMQYOng6OFyk7ZYjehXNjDA/LRIXHgcGSSu+pVBORuSHeEmj1hs0klFqEMLckX
fkHIG5of6InCvTJoMFZsRM87fRos6Zm2j4LbzAP1AF9IFsHm2VuzCRODySqrcO3h
4rggJ3ONFmABQkmxK4PtMy1vKDOwDiIsjo5xPmCOxX0RXebVu9dWhlOpvz94QKZI
4rcm1I5rdUTxeQBkp6X74KUN/c5Bv08CHy1bxK2hSJdpgrSxae2aayD2hZNr91Ho
Fipysjf57qdCF1up90X44ZxyYGmq+EYhMDiYhHGh9/fgqfUoiTxFcwT0EE+rrlLd
rUTsetY7Og+6r95OMvBzG08CAwEAAaN7MHkwDAYDVR0TAQH/BAIwADAOBgNVHQ8B
Af8EBAMCB4AwEwYDVR0lBAwwCgYIKwYBBQUHAwEwHQYDVR0OBBYEFFjq9uAPxl+E
tvGUVe9tY8pv2KkpMCUGA1UdEQQeMByCGnBvcnRhbC5sYW50ZXJuZmlzaC5leGFt
cGxlMA0GCSqGSIb3DQEBCwUAA4IBAQBUOMxa761WVA0dO10igJMD4llsNRTyw4m9
CUOLzaRIJTkEH/tymiZxV0NUwMYoXLPElYW+VGMWIdQM8HyW9fW0ZVIPOStDhZBd
SQ3a637N4iqH5HukK/xXIt3UttJpdR3/Avhjs6ZDPEZH11oNGBirEqiGf4kjLa50
au7V9QybKG6UjSFmyaiMgmtqrEM68LT0BAY/N54xxU2+4Pg5yd82ZXJAyMR9aVKB
+Ayo265PBU4aKvPigLauxDTN/au7+iyx3W8uSYn7rJx6ZpypW6c1xfDe8cl51D3O
2IN3Ix3OcydsIL/W3m01cCDq3ILo3lMIXNsHNert3yGcBuiHCazz
-----END CERTIFICATE-----
`,
    text: `Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            23:ff:d0:4f:9d:6f:2c:67:e5:0e:f9:d0:93:73:87:35:bc:66:0f:60
        Signature Algorithm: sha256WithRSAEncryption
        Issuer: CN=portal.lanternfish.example
        Validity
            Not Before: Mar  2 00:00:00 2027 GMT
            Not After : Mar  1 23:59:59 2028 GMT
        Subject: CN=portal.lanternfish.example
        Subject Public Key Info:
            Public Key Algorithm: rsaEncryption
                Public-Key: (2048 bit)
                Modulus:
                    00:a8:8c:41:83:a7:83:a3:85:ca:4e:d9:62:37:a1:
                    5c:d8:c3:03:f2:d1:21:71:e0:70:64:92:bb:ea:55:
                    04:e4:6e:48:77:84:9a:3d:61:b3:49:25:16:a1:0c:
                    2d:c9:17:7e:41:c8:1b:9a:1f:e8:89:c2:bd:32:68:
                    30:56:6c:44:cf:3b:7d:1a:2c:e9:99:b6:8f:82:db:
                    cc:03:f5:00:5f:48:16:c1:e6:d9:5b:b3:09:13:83:
                    c9:2a:ab:70:ed:e1:e2:b8:20:27:73:8d:16:60:01:
                    42:49:b1:2b:83:ed:33:2d:6f:28:33:b0:0e:22:2c:
                    8e:8e:71:3e:60:8e:c5:7d:11:5d:e6:d5:bb:d7:56:
                    86:53:a9:bf:3f:78:40:a6:48:e2:b7:26:d4:8e:6b:
                    75:44:f1:79:00:64:a7:a5:fb:e0:a5:0d:fd:ce:41:
                    bf:4f:02:1f:2d:5b:c4:ad:a1:48:97:69:82:b4:b1:
                    69:ed:9a:6b:20:f6:85:93:6b:f7:51:e8:16:2a:72:
                    b2:37:f9:ee:a7:42:17:5b:a9:f7:45:f8:e1:9c:72:
                    60:69:aa:f8:46:21:30:38:98:84:71:a1:f7:f7:e0:
                    a9:f5:28:89:3c:45:73:04:f4:10:4f:ab:ae:52:dd:
                    ad:44:ec:7a:d6:3b:3a:0f:ba:af:de:4e:32:f0:73:
                    1b:4f
                Exponent: 65537 (0x10001)
        X509v3 extensions:
            X509v3 Basic Constraints: critical
                CA:FALSE
            X509v3 Key Usage: critical
                Digital Signature
            X509v3 Extended Key Usage: 
                TLS Web Server Authentication
            X509v3 Subject Key Identifier: 
                58:EA:F6:E0:0F:C6:5F:84:B6:F1:94:55:EF:6D:63:CA:6F:D8:A9:29
            X509v3 Subject Alternative Name: 
                DNS:portal.lanternfish.example
    Signature Algorithm: sha256WithRSAEncryption
    Signature Value:
        54:38:cc:5a:ef:ad:56:54:0d:1d:3b:5d:22:80:93:03:e2:59:
        6c:35:14:f2:c3:89:bd:09:43:8b:cd:a4:48:25:39:04:1f:fb:
        72:9a:26:71:57:43:54:c0:c6:28:5c:b3:c4:95:85:be:54:63:
        16:21:d4:0c:f0:7c:96:f5:f5:b4:65:52:0f:39:2b:43:85:90:
        5d:49:0d:da:eb:7e:cd:e2:2a:87:e4:7b:a4:2b:fc:57:22:dd:
        d4:b6:d2:69:75:1d:ff:02:f8:63:b3:a6:43:3c:46:47:d7:5a:
        0d:18:18:ab:12:a8:86:7f:89:23:2d:ae:74:6a:ee:d5:f5:0c:
        9b:28:6e:94:8d:21:66:c9:a8:8c:82:6b:6a:ac:43:3a:f0:b4:
        f4:04:06:3f:37:9e:31:c5:4d:be:e0:f8:39:c9:df:36:65:72:
        40:c8:c4:7d:69:52:81:f8:0c:a8:db:ae:4f:05:4e:1a:2a:f3:
        e2:80:b6:ae:c4:34:cd:fd:ab:bb:fa:2c:b1:dd:6f:2e:49:89:
        fb:ac:9c:7a:66:9c:a9:5b:a7:35:c5:f0:de:f1:c9:79:d4:3d:
        ce:d8:83:77:23:1d:ce:73:27:6c:20:bf:d6:de:6d:35:70:20:
        ea:dc:82:e8:de:53:08:5c:db:07:35:ea:ed:df:21:9c:06:e8:
        87:09:ac:f3
`,
    print: '89:19:C8:85:46:B9:83:9A:C8:BA:3F:DB:BA:72:4B:72:95:0B:D0:D5:1D:34:8B:29:50:E2:D7:BE:7E:12:F8:80',
  },
  labels: {
    pem: `-----BEGIN CERTIFICATE-----
MIIE1DCCArygAwIBAgIULTAwnJVfj2mWtv/x6H/7adJ+n9gwDQYJKoZIhvcNAQEL
BQAwRDEeMBwGA1UECgwVTGFudGVybmZpc2ggTG9naXN0aWNzMSIwIAYDVQQDDBlM
YW50ZXJuZmlzaCBJbnRlcm5hbCBSb290MB4XDTI2MDQyMDAwMDAwMFoXDTI4MDQx
OTIzNTk1OVowRTEeMBwGA1UECgwVTGFudGVybmZpc2ggTG9naXN0aWNzMSMwIQYD
VQQDDBpsYWJlbHMubGFudGVybmZpc2guZXhhbXBsZTCCASIwDQYJKoZIhvcNAQEB
BQADggEPADCCAQoCggEBAK5pftvnuLLWzM7pNC+DG+3VwCuLBwBF8OF2Otjs8VB6
yVIYdE8v1bRFYAtkQ2SrKuVy1+BgN57nA/5pDBXiBMxCeXatWpC5rkzURVboE3gB
yS7q8WCj67RErOcvtVCni+Hl7nOSkwSSrmWKx7k6UUOizljHdlpfMPm+zT9ir4Co
yO1WzdrOHWWqKklDS0UlZv2EGnAFJ4/lJ9N86ad7Apr5eMcKdTO2sajLBXaulszh
Uxpm8JR4wgJXw2g7WMDPSyIWgP+bCOGXYqeziDJiDda7h0x/LOU34AJ/5SKm8XUy
M7HxjLTJ6eUXtL31+T75BmMREhcAWyaRI7ixlTv6QlUCAwEAAaOBvDCBuTAMBgNV
HRMBAf8EAjAAMA4GA1UdDwEB/wQEAwIHgDATBgNVHSUEDDAKBggrBgEFBQcDATAd
BgNVHQ4EFgQUa4wXFYxvTA/fBvnEBlBDsp26fmAwHwYDVR0jBBgwFoAUqrDnBq1T
x21dzR8k2nCqdG0Gft8wRAYDVR0RBD0wO4IabGFiZWxzLmxhbnRlcm5maXNoLmV4
YW1wbGWCHWxmLXdlYi0wMS5sYW50ZXJuZmlzaC5leGFtcGxlMA0GCSqGSIb3DQEB
CwUAA4ICAQAH/9hVBkEYT54vNJB+8msGcy/wWXmlXzlWKLgZTMdtIkunUTSdW+3O
0aVqDVZ1maGbZQM8Q+xVaw1wlrDkZZo3qCiJU7WtUm8z2+9HlTUUg6kuMOrEmXGD
aVyaXHKqWJQMTTjbdTqeTSnng1E1NCtKKDXwzJwMt3ml/6uqlbk+xneFV6R80fPy
YptZ6y5K+QulqspeClTXKAec+iSESGlEsoOiUessQCCiRnJEGQ6vY+jSKrGkHxE1
S8zIkPQ8A2AXQiMiuHilMxf/ImUA5MXA+fmtL2xI4KofJvyU7KSXsyppJUF3ttpR
WIaA5mVE0yXQAVU48bXm8oTQQ3oMCT8F65w04qCkRtbhN722DyvGEzJq4cBfvJEr
nRYW0v7apG0rPjUqiH3FylF7gQ06axJ7aKj8wm/uB4ysf3nnhM+tbHs08yBHKZ1N
h6A1it2Ac59mRULpvZqzM13qRVo7RyrVq3kfy9LkU702TBnfQCKAT/fOIX+skJwy
Lb0u3jo1rR+Oom4BI4ktsewxb0yaMaiWzg/HX27BKem6Hyebap5Spn4vI7/rNeIv
eZHxlHnl0KE46ZkYxZgENm4aAC58PCVUMS7Yh8mzCackFD3hfw8rrkLcCrlv+AbT
kQ/TQn1N8NUMML+XtxG8JVO/kZqwz7QDTa0G8TX5K7KexZwX+eO2yA==
-----END CERTIFICATE-----
`,
    text: `Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            2d:30:30:9c:95:5f:8f:69:96:b6:ff:f1:e8:7f:fb:69:d2:7e:9f:d8
        Signature Algorithm: sha256WithRSAEncryption
        Issuer: O=Lanternfish Logistics, CN=Lanternfish Internal Root
        Validity
            Not Before: Apr 20 00:00:00 2026 GMT
            Not After : Apr 19 23:59:59 2028 GMT
        Subject: O=Lanternfish Logistics, CN=labels.lanternfish.example
        Subject Public Key Info:
            Public Key Algorithm: rsaEncryption
                Public-Key: (2048 bit)
                Modulus:
                    00:ae:69:7e:db:e7:b8:b2:d6:cc:ce:e9:34:2f:83:
                    1b:ed:d5:c0:2b:8b:07:00:45:f0:e1:76:3a:d8:ec:
                    f1:50:7a:c9:52:18:74:4f:2f:d5:b4:45:60:0b:64:
                    43:64:ab:2a:e5:72:d7:e0:60:37:9e:e7:03:fe:69:
                    0c:15:e2:04:cc:42:79:76:ad:5a:90:b9:ae:4c:d4:
                    45:56:e8:13:78:01:c9:2e:ea:f1:60:a3:eb:b4:44:
                    ac:e7:2f:b5:50:a7:8b:e1:e5:ee:73:92:93:04:92:
                    ae:65:8a:c7:b9:3a:51:43:a2:ce:58:c7:76:5a:5f:
                    30:f9:be:cd:3f:62:af:80:a8:c8:ed:56:cd:da:ce:
                    1d:65:aa:2a:49:43:4b:45:25:66:fd:84:1a:70:05:
                    27:8f:e5:27:d3:7c:e9:a7:7b:02:9a:f9:78:c7:0a:
                    75:33:b6:b1:a8:cb:05:76:ae:96:cc:e1:53:1a:66:
                    f0:94:78:c2:02:57:c3:68:3b:58:c0:cf:4b:22:16:
                    80:ff:9b:08:e1:97:62:a7:b3:88:32:62:0d:d6:bb:
                    87:4c:7f:2c:e5:37:e0:02:7f:e5:22:a6:f1:75:32:
                    33:b1:f1:8c:b4:c9:e9:e5:17:b4:bd:f5:f9:3e:f9:
                    06:63:11:12:17:00:5b:26:91:23:b8:b1:95:3b:fa:
                    42:55
                Exponent: 65537 (0x10001)
        X509v3 extensions:
            X509v3 Basic Constraints: critical
                CA:FALSE
            X509v3 Key Usage: critical
                Digital Signature
            X509v3 Extended Key Usage: 
                TLS Web Server Authentication
            X509v3 Subject Key Identifier: 
                6B:8C:17:15:8C:6F:4C:0F:DF:06:F9:C4:06:50:43:B2:9D:BA:7E:60
            X509v3 Authority Key Identifier: 
                AA:B0:E7:06:AD:53:C7:6D:5D:CD:1F:24:DA:70:AA:74:6D:06:7E:DF
            X509v3 Subject Alternative Name: 
                DNS:labels.lanternfish.example, DNS:lf-web-01.lanternfish.example
    Signature Algorithm: sha256WithRSAEncryption
    Signature Value:
        07:ff:d8:55:06:41:18:4f:9e:2f:34:90:7e:f2:6b:06:73:2f:
        f0:59:79:a5:5f:39:56:28:b8:19:4c:c7:6d:22:4b:a7:51:34:
        9d:5b:ed:ce:d1:a5:6a:0d:56:75:99:a1:9b:65:03:3c:43:ec:
        55:6b:0d:70:96:b0:e4:65:9a:37:a8:28:89:53:b5:ad:52:6f:
        33:db:ef:47:95:35:14:83:a9:2e:30:ea:c4:99:71:83:69:5c:
        9a:5c:72:aa:58:94:0c:4d:38:db:75:3a:9e:4d:29:e7:83:51:
        35:34:2b:4a:28:35:f0:cc:9c:0c:b7:79:a5:ff:ab:aa:95:b9:
        3e:c6:77:85:57:a4:7c:d1:f3:f2:62:9b:59:eb:2e:4a:f9:0b:
        a5:aa:ca:5e:0a:54:d7:28:07:9c:fa:24:84:48:69:44:b2:83:
        a2:51:eb:2c:40:20:a2:46:72:44:19:0e:af:63:e8:d2:2a:b1:
        a4:1f:11:35:4b:cc:c8:90:f4:3c:03:60:17:42:23:22:b8:78:
        a5:33:17:ff:22:65:00:e4:c5:c0:f9:f9:ad:2f:6c:48:e0:aa:
        1f:26:fc:94:ec:a4:97:b3:2a:69:25:41:77:b6:da:51:58:86:
        80:e6:65:44:d3:25:d0:01:55:38:f1:b5:e6:f2:84:d0:43:7a:
        0c:09:3f:05:eb:9c:34:e2:a0:a4:46:d6:e1:37:bd:b6:0f:2b:
        c6:13:32:6a:e1:c0:5f:bc:91:2b:9d:16:16:d2:fe:da:a4:6d:
        2b:3e:35:2a:88:7d:c5:ca:51:7b:81:0d:3a:6b:12:7b:68:a8:
        fc:c2:6f:ee:07:8c:ac:7f:79:e7:84:cf:ad:6c:7b:34:f3:20:
        47:29:9d:4d:87:a0:35:8a:dd:80:73:9f:66:45:42:e9:bd:9a:
        b3:33:5d:ea:45:5a:3b:47:2a:d5:ab:79:1f:cb:d2:e4:53:bd:
        36:4c:19:df:40:22:80:4f:f7:ce:21:7f:ac:90:9c:32:2d:bd:
        2e:de:3a:35:ad:1f:8e:a2:6e:01:23:89:2d:b1:ec:31:6f:4c:
        9a:31:a8:96:ce:0f:c7:5f:6e:c1:29:e9:ba:1f:27:9b:6a:9e:
        52:a6:7e:2f:23:bf:eb:35:e2:2f:79:91:f1:94:79:e5:d0:a1:
        38:e9:99:18:c5:98:04:36:6e:1a:00:2e:7c:3c:25:54:31:2e:
        d8:87:c9:b3:09:a7:24:14:3d:e1:7f:0f:2b:ae:42:dc:0a:b9:
        6f:f8:06:d3:91:0f:d3:42:7d:4d:f0:d5:0c:30:bf:97:b7:11:
        bc:25:53:bf:91:9a:b0:cf:b4:03:4d:ad:06:f1:35:f9:2b:b2:
        9e:c5:9c:17:f9:e3:b6:c8
`,
    print: 'B9:AB:BA:28:47:64:0A:1A:6F:0D:22:BD:2C:EC:68:18:0E:BB:2A:6C:6C:2B:91:41:ED:0B:34:78:D4:66:A9:D3',
  },
} satisfies Record<string, Cert>;
