self.addEventListener("push",e=>{const d=e.data.json();e.waitUntil(self.registration.showNotification(d.t,{body:d.b}))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.openWindow("/"))});
