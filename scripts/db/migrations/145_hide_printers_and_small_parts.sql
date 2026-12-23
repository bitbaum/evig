-- Take evig's printers, drives, cables and small PC parts out of the shop.
--
-- Decided by the owner on 2026-12-23. The listings become drafts; nothing is
-- deleted. To bring one back, set its status to 'active' again (admin,
-- Marketplace). Listed by id because many are filed under the wrong category
-- (hard drives under desktops and network). Members' own listings are not
-- touched, nor is anything sold or reserved.

UPDATE listings
SET status = 'draft', updated_at = NOW()
WHERE status = 'active'
  AND is_revampit = true
  AND id IN (
    '1414540d-a9bf-406c-8d78-bb3af95992f8', -- AMD Ryzen 5 2400G
    '6ab71dfe-1ee1-4416-95e2-d58bcf1de6ab', -- ATI 3D RAGE II+DVD
    '4c7b3cf1-fe76-4655-b45c-34f3b73594cf', -- ATI Radeon HD 5450 R 81 KLK
    '26071c01-6317-409d-bd36-a22b3e9b806f', -- ATI Radeon X600 128MB
    'efc6e21c-8092-4b5a-84ee-a4386625bff3', -- Advanced Micro Devices, Inc. CPU: AMD Ryzen 5 5600GT
    '8510b52b-bccc-47a8-81e0-56e83f093180', -- Delta Electronics FHS-A7015S
    '76839366-8079-495f-a928-a6865a56f0dd', -- Festplatte Samsung SpinPoint SP2504C 250GB
    '063ccbbf-4a7e-49f8-9d04-24bb04012c8f', -- Festplatte Western Digital Caviar Blue WD5000AAKS
    '6947020e-fae6-4bc7-9253-9344515d0898', -- Gainward NVIDIA GeForce4 Ti 4200 64MB (GZ1620AGO000)
    '7eeadce5-9d4f-4a60-886b-de9500dc5c3c', -- Hitachi Deskstar HDS722516VLAT80
    'ebf4ca0b-5d59-465a-b9ff-103ea66e0b0b', -- Hitachi HDS721010CLA632
    'b59dbd3b-6c9d-4572-91bf-d00462c272f9', -- IBM 5 1/4" Diskette Drive Adapter
    'ef362d43-605a-43e9-b08c-368b69cc0f20', -- Intel Core 2 Duo E8400
    'a096fdc7-db8d-4586-98b3-1717a2147af8', -- Matrox MGA G200A D2
    'ba5b785a-41dc-4f4d-993f-ecfd0031bbe5', -- Nvidia GeForce 9800 GTX
    'a2287bff-8849-4409-a572-98f9bee1a89b', -- Samsung HD322HJ, 320GB
    'd5e88c20-be8c-4630-8a6e-6c7b60d3fab8', -- Seagate Barracuda ST1000DM003
    'e23a292a-8753-4e62-8554-8cfcbfc95198', -- Seagate Barracuda ST31000524AS
    '7623461a-0dc0-4e88-ac68-9d6e85a54339', -- Seagate Barracuda ST3750528AS
    '4ef1041e-f258-481f-8456-d17b323c6d95', -- Seagate ST1000DM010
    '825a0106-5289-4224-bf7d-37e7e284c1d5', -- Western Digital Caviar WD800JD-60LSA5
    '7dc6c9dc-44bd-4190-b529-529dc471ca54', -- Western Digital WD WD5000AAKX
    '1e8cc7ea-0f8f-471b-9223-4898bdd75444', -- Western Digital WD1002FAEX Black 1TB
    '514eae41-61fd-40be-bedc-9386f95f0cbd', -- Western Digital WD1003FBYX-01Y7B0
    '1d0bb8a3-6483-4c52-9270-02c5d38fd1e2', -- Western Digital WD10EARX-22N0YB0
    '12cda026-1cc4-467c-a7a6-0c7ca2e75f38', -- Western Digital WD30PURX-64P6ZY0
    '288c411a-bc18-418f-a4ac-e1119d46137a', -- Western Digital WD5000AADS-00S9B0
    'e6badd88-ccf8-44a6-a76a-87847797c789', -- Western Digital WD5000AAKS-00V1A0 500GB
    'afca2781-76b1-4f97-9579-e5864a01bdd2', -- Western Digital WD5000AAKX 500GB
    'bf11fc11-c939-4290-9dd9-852453027e4a', -- Western Digital WD5000AAKX-001CA0 500GB
    'b1b68d52-2c37-4340-a39a-fda5cdcbca5f', -- Western Digital WD5000AAKX-083CA1
    '0ceaf9a0-6b9c-47d1-b8c6-bd923f027df0', -- Western Digital WD5000AAKX-22ERMA0
    'a0342931-feab-405d-be40-66f7462fca2b', -- WesternDigital WD2500JS-40TGB0 250GB
    'fc1e2ebe-e19b-4d3b-a0a2-40a382751ae3', -- diverse Stromkabel PC EU
    '3203e959-2c8e-4a53-b0dd-f2cb6dbbd465', -- j5 create JUA230
    '09862391-5c39-488d-958c-bb164f38d3c0', -- unbekannt Stromkabel PC Schweiz
    'af26b8a4-6a00-44df-b69b-3cedccfb94ff', -- Brother DCP-7060D
    '8978ebf0-748b-4a8e-a0be-0ba4abf09c5a', -- Brother DCP-J774DW
    'c6665c84-27b9-454c-af5f-8e49dcd440b9', -- Brother DCP 9055CDN All in One Drucker
    '924455eb-3a15-413a-a146-d7ca76dfc5e7', -- Brother HL-L2350DW
    'b1aea2ae-d36b-4c6c-b963-9a471fb75b7f', -- Brother MFC-J4625DW
    '45b457ec-edbe-46e0-8364-d7861829636f', -- Canon PIXMA PRO 100 Desktop Fotodrucker
    '0d2f29c4-773d-4231-8d20-f485f9932c43', -- Canon Pixma TS5350 All-in-One Wireless Inkjet Printer
    '2ce9aea0-5f49-45a1-a6df-596eef9bfa36', -- Canon i-Sensys MF744Cdw
    '0445f72a-9cda-4824-a435-91009023d9d4', -- Canon mb2350
    '82037c42-7eaa-4293-aa5a-e59421916bec', -- Drucker Brother HL-1430
    '63ad5e6a-ad34-4569-920b-9b6e1ea79e97', -- Drucker HP LaserJet P3005dn
    '49214546-2cf2-48f9-9e41-928a5ad635a7', -- AMD Ryzen 5 9600
    'a37b334d-c3a9-4d11-866b-73ed7fa8cfe9', -- AMD Ryzen  5 9600
    'ecb6195d-0343-4bd4-8338-6ab8e05da37e', -- ASRock P55 Extreme4 Motherboard
    '1c0246f0-1f4b-4d89-83fa-29e3a3323f6a', -- ASUS EAH4870 DK TOP
    'ed9f59fd-e84f-4275-920e-fc03e4a410e6', -- ASUS EN6200LE TC512/TD/256M
    '0338186e-679a-4da0-b8a1-908f5c4726a2', -- ASUS V8460 Ultra
    'e86f9982-22fa-4eab-9ae4-73d294b9e2c7', -- ASUS V9570/TD/128M/A
    'd1d61314-fd31-486c-9fe4-1046c084604a', -- ATI Radeon 7500 64M DDR V/D/VO
    '2126e0be-6192-4090-9023-39f4aac3dba3', -- ATI Radeon 9800 Pro
    '651483f4-980c-4bff-853b-a0dc79b97594', -- ATI Radeon HD 2400 XT (109-B27631-00)
    '2a75b4c1-2102-47de-b867-ab177a613ee7', -- ATi Rage XL 1026670201
    'c53cae50-d053-42c7-8093-7f29895c3669', -- Advanced Micro Devices AMD B170 ATI Radeon 256MB DVI S-Video PCIe Vide
    'cd223c8f-d545-4837-9cfd-3ba0f9ffc7c7', -- Arctic Freezer 7 Pro
    '121c1f67-0dbb-4106-92a8-662a6b623261', -- Asus EAH5450 SILENT/DI/1GD3(LP)
    '94ba09c0-c625-4b54-b487-874b4b36170b', -- Be Quiet! Dark Power Pro 10 750W
    '534646f7-26c7-41cb-9506-9865972d267b', -- CPU-K hler AMD Wraith Stealth AM4
    '9dbfa799-e250-48ec-9e65-bc24f864959a', -- CPU K hler Cryorig A80 Hybrid
    'faf1f2b1-491a-4caf-9937-93abdc002d1d', -- Club3D CGA-3452
    'f2f2d29a-3a9c-48c6-b013-747c4e911ad7', -- Corsair Hydro Series H60 (CWCH60)
    'e3a4187a-1b65-45d3-b584-5340326a8a77', -- DVD RW Laufwerk Pioneer DVR 106D
    '2abf5657-7095-484a-950a-b01fac854557', -- External Tape Drive SyQuest SyJet1SE 1.5GB
    'f6ad2681-4f4e-4dc7-ae16-4b0f38d23fb5', -- Externes Zip-Laufwerk Iomega Z100S2 100MB
    'a3e1e60f-c019-43e4-9322-b9c349912e7e', -- Festplatte Hitachi Deskstar HDS728080PLAT20 80GB
    '98d06ae7-1a6f-4405-bd60-e86ef2003f05', -- Festplatte Samsung HD300LD
    '04c467db-61ad-48c8-89e5-35e579467651', -- Festplatte Seagate Barracuda 7200.12 250 GB
    'e1a9d619-0027-4585-b487-a3cb5c2006bd', -- GELID Solutions GELID Silent 12 PWM (Geh usel fter)
    'f5f5a80a-ea64-49de-9db2-1940c2092282', -- GIGABYTE GV-R485MC-1GI
    '830e2b4b-9c55-4260-b107-619f463cc467', -- Gigabyte GA-H97-HD3 Ultra Durable ATX-Motherboard
    'deaaf04e-88f9-4da9-89f5-417e85cf91ab', -- Grafikkarte ASUS V9570/TD 128 MB DDR AGP 8X
    '8ec91aa4-a030-43c1-acab-89595f96f7bb', -- Grafikkarte ATI Radeon 9600 109-A58503-20
    '6988a55e-37ad-43fe-a81f-ba946016b3f4', -- Grafikkarte ATI Radeon 9600 XT
    '84059f32-5c89-44ab-8830-6e5ba1ac483c', -- Grafikkarte Asus EN8600GT SILENT/HTDP/512M/A
    '90ee452a-37eb-4249-a916-5e3bc516d4ec', -- Grafikkarte NVIDIA P317 Quadro FX3450
    '1dd677d0-6d44-403b-9830-7c22905bc975', -- Grafikkarte Prolink PixelView MVGA NVG25GA NVIDIA GeForce4 Ti4200
    'bf25e2c8-7073-4975-95b3-99f201ea338b', -- HP MB001000GWFGF 1TB
    '7a505743-0be7-42fb-914c-166756ab3e36', -- HP Nvidia GT 730 (D17M1HP-GRAYLING REV: 1.01)
    '429ddf75-fcca-4811-aa50-2b32aa984b02', -- Hewlett Packard HP MB2000FBZPN 2TB 7.2K RPM 6G SAS 3.5 Zoll HDD
    '7fe3d5b7-749d-4f70-80d4-fec66c91b5ff', -- Hewlett-Packard Enterprise HPE EF0300FATFD
    'cceedd20-ab2e-41e2-848e-3341cf821a07', -- Intel E97379-003
    'f8299dc9-1cff-4dac-a5bf-89fb5312975f', -- Internes DVD-ROM-Laufwerk Toshiba SD M1502
    'd96a19b4-6f1a-4ed4-8de6-b0cc6986d302', -- LaCie Rikiki USB 3.0 1TB
    '212ea811-947f-497f-a793-92bd426d8f90', -- MSI MX4000-T128 (8936 VER: 120)
    'c35f63cd-4777-4253-ad11-5f8d16cb3a5b', -- Matrox MGI PH-A128R
    'fcbccf0d-b1ea-4197-8ec7-bfbe263ff460', -- NVIDIA GeForce 9800 GTX
    '0e8d58f5-5f12-4de3-8d96-e35ab6906aff', -- NVIDIA GeForce FX 5200 128MB AGP DDR TV-OUT DVI
    '1b805e73-b778-4387-bfb7-e2c2c857f421', -- NVIDIA GeForce GTX 480
    'ce8ab63a-5c30-4fa4-923a-cbd33df8e182', -- Nidec D09B-12PLL
    '2f774276-c784-4133-809d-728adcc898e4', -- Nvidia 8400GS PCI-E 512MB
    'c164d3bb-e769-4008-9812-1298ab674a01', -- Nvidia Riva TNT2 M64 32MB VGA AGP Graphics Card MVGA-
    '5676cfb0-b729-42b7-bc7e-bef803f93e3a', -- Optisches Laufwerk LiteOn LTD-163 DVD-ROM Drive
    'd506fd39-799c-4dc0-9769-a3ad9ce55ff3', -- S3 Trio 3D/2X QCE2HC
    'e17a6820-6e5e-4c3f-80aa-7d7935e436c0', -- Samsung Spinpoint F3 HD103SM
    '45628f2c-5618-47b1-b89a-cf7a2f125114', -- Sapphire Radeon HD 4870 X2
    'e85d1d70-c150-4431-a59f-e9137b53e499', -- Seagate Barracuda 7200.10
    'b6c5f3c4-2ea7-4839-bcd2-aaeeb2e93fb7', -- Seagate Barracuda Green ST2000DL003
    'ae33abce-ac68-4da1-ac39-3d2e61fc008c', -- Western Digital Blue WD10EZEX
    '40d4f8db-280c-4c17-8efd-89266278d248', -- Western Digital Festplatte WD1003FBYX-01Y7B1
    '402adae0-c826-474d-9000-3b64238b2c95', -- Western Digital Purple 4TB (WD40PURX-64GVNY0)
    '4a34e188-deee-41c7-9d3b-422b5592913f', -- Western Digital WD10EURX 1TB
    'ce925bbb-18a0-48d3-83c0-4d0b94bc300b', -- Western Digital WD2002FYPS-02W3B0 Enterprise Hard Drive
    'f3eeac4e-fd90-4c75-ac7d-01ca17953361', -- Western Digital WD2003FYYS-02W0B1 2TB
    '4d6cc76f-33fe-4476-97a2-03b5975439db', -- WesternDigital WD1002FBYS RE3 Enterprise 1TB
    '3f8a008d-e3b8-48d0-bebb-122124e6f933', -- Zilog 8803040466 5 1/4" Diskette Drive Adapter
    '8bc1230e-7e07-4c18-963a-9f2fe9f6332e', -- AC DC Adapter 12 V / 4 A (48 W) f r die Microsoft Surface Docking Stat
    '882c1a04-6bc7-48ff-a8a6-320ef056734d', -- HP EF0300FARMU
    '234f8012-581b-4d7f-a8c6-f084467fa93b', -- HP NC365T 4-Port Ethernet Server Adapter
    'e8b1cc7c-0410-457e-8738-9a5c0eb53c3c', -- Netzwerkadapter Intel Ethernet Converged Network Adapter X550 T2
    'b6d165e0-be3a-4f5f-90cc-b2864049c9ec', -- Samsung HD204UI, 2TB
    '27939790-e0f6-4373-bf2d-b0a77504dbcf', -- Samsung SpinPoint HD103UJ
    'ae1cc4e2-fc4b-4737-bac6-05bf9274cf08', -- Seagate Barracuda 7200.9 ST3500841A
    '02b33910-395b-482a-846d-e901ec58ed9e', -- Seagate ST1000NM0033
    'd07f5997-ae37-4514-ba83-07e38eaf5bf9', -- Seagate ST2000DM001 2000GB
    '36585763-4c14-4771-988e-89b960ad0626', -- Seagate ST3500418AS 500GB
    '56790bdd-2758-4c86-87d1-7ce10acca4fa', -- Supermicro AOC-SG-I2
    '70c1f91d-d7ef-4f3a-94ed-5de70e4f58e9', -- TP-Link Archer T4E AC1200
    'cc74d1ad-8a49-4c0e-a951-168a07b9b80a', -- Toshiba DT01ACA050 500GB
    'dc58ac93-28b6-4a0f-9c60-ec0225f8f422', -- Western Digital Blue WD10EZEX 1TB
    '77db4e55-6c61-47e9-bb7d-fb87de0bb33f', -- Western Digital WD2000FYYZ-01UL1B2 2.0TB
    'e4a527a5-ecff-493f-bacb-b43c054ca1ba', -- Western Digital WD20EZRX
    '08346ea5-ea4d-490d-8833-17e618175d8c', -- Western Digital WD40EFRX 4TB
    'f278114d-c1f8-409f-a987-33ccad005544', -- Broadcom BCM957810A1009G
    '9a388d59-d847-4334-acf1-f015a1f8a99c', -- Canon MAXIFY MF235w
    '7cfb13cb-f11f-4fec-83a9-02aab0f5726d', -- HP EF0300FATFD
    'afb5fa12-3fe5-4b8c-9470-d24c2b6477d9', -- diverse Monitorkabel VGA-VGA 1.8m
    'ec5bff98-b3ac-46d9-a601-6ebe690efb1a', -- intel E41759-002
    '2ea3af5a-fe0e-4947-ae30-b80e5af2f150' -- unbekannt SCSI1 Karte mit ISA-Schnittstelle
  );
