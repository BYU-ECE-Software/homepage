---
slug: "byu-created-software-could-significantly-extend-wi-fi-range-for-smart-home-devices"
title: "Researchers create way to significantly extend Wi-Fi range for smart-home devices"
description: "Computer engineers have created a protocol that significantly extends the distance a Wi-Fi-enabled device can send and receive signals."
date: "2019-10-24"
author: "Todd Hollingshead"
sourceUrl: "https://news.byu.edu/byu-created-software-could-significantly-extend-wi-fi-range-for-smart-home-devices"
image: "/news/byu-created-software-could-significantly-extend-wi-fi-range-for-smart-home-devices/image-01.jpg"
imageAlt: "Professor Phil Lundrigan"
---

A group of researchers led by a BYU computer engineering professor has created a protocol that significantly extends the distance a Wi-Fi-enabled device can send and receive signals.

The engineering innovation requires no new hardware to enhance the signal range for “internet of things” devices, like a door sensor or motion detector, but can extend the distance these devices can be installed from a Wi-Fi access point by more than 60 meters, according to test results.

“That’s the really cool thing about this technology: it’s all done in software,” said Phil Lundrigan, assistant professor of computer engineering at BYU. “In theory, we could install this on almost any Wi-Fi enabled device with a simple software update.”

The new protocol is called On-Off Noise Power Communication (opens in a new tab) and is programmed right on top of the existing Wi-Fi protocol using the same hardware. While Wi-Fi requires speeds of at least one megabit per second (1 Mbps) to maintain a signal, the “ONPC” protocol Lundrigan and his co-authors created can maintain a signal on as low as 1 bit per second — one millionth of the data speed required by Wi-Fi.

BEYOND WIFI; GOING FOR NOISE

To do so, Lundrigan, Neal Patwari of Washington University (in St. Louis) and Sneha Kasera of the University of Utah adjusted the transmitter in a Wi-Fi-enabled device to send wireless noise in addition to data. They programmed into the Wi-Fi sensor a series of 1s and 0s, essentially turning the signal on and off in a specific pattern. The Wi-Fi router was able to distinguish this pattern from the surrounding wireless noise (from computers, televisions and cell phones) and therefore know that the sensor was still transmitting something, even if the data wasn’t being received.

“If the access point (router) hears this code, it says, ‘OK, I know the sensor is still alive and trying to reach me, it’s just out of range,’” Patwari said. “It’s basically sending 1 bit of information that says it’s alive.”

But according to Lundrigan, 1 bit of information is sufficient for many Wi-Fi enabled devices that simply need an on/off message, such as a garage door sensor, an air quality monitor or even a sprinkler system. During their research, the authors successfully implemented their ONPC protocol, along with a cleverly named application to manage the protocol (“Stayin’ Alive”), ultimately extending the range of an off-the-shelf device 67 meters beyond the range of standard Wi-Fi.

MAJOR IMPLICATIONS NOW AND FUTURE

The researchers made clear to point out that their ONPC protocol is not meant to replace Wi-Fi or even long-range wireless protocols like LoRa, but is meant to supplement Wi-Fi. Specifically, only when Stayin’ Alive detects that the Wi-Fi device has lost its connection, it starts transmitting data using ONPC.

That being said, authors believe the innovation could make LoRa even longer range or be used on top of other wireless technologies. “We can send and receive data regardless of what Wi-Fi is doing; all we need is the ability to transmit energy and then receive noise measurements,” Lundrigan said. “We could apply this to cellular or Bluetooth as well."

The research was presented on October 22 at the International Conference on Mobile Computing and Networking in Los Cabos, Mexico. MobiCom is one of the premier computer engineering conferences, with an acceptance rate for papers usually under 20 percent, and closer to 15 percent this year.

Lundrigan runs the Network Enhanced Technologies Lab (NET) at BYU. NET is focused on building real systems that enhance and extend wireless networks, Internet of Things, security, privacy and reliability. Take a look at what they’re up to right now: https://netlab.byu.edu/projects/ (opens in a new tab)
