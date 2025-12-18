"""
API клиент для взаимодействия с системой мониторинга
"""
import aiohttp
from typing import Optional, List, Dict, Any
from config import DEVICES_API_URL, ZABBIX_API_URL, ZABBIX_USER, ZABBIX_PASSWORD


class APIClient:
    """Клиент для работы с API системы мониторинга"""
    
    def __init__(self):
        self.devices_url = DEVICES_API_URL
        self.zabbix_url = ZABBIX_API_URL
        self.zabbix_token: Optional[str] = None
        self.request_id = 1
    
    async def _request(self, url: str, method: str = "GET", json: dict = None) -> dict:
        """Выполнить HTTP запрос"""
        async with aiohttp.ClientSession() as session:
            if method == "GET":
                async with session.get(url) as resp:
                    return await resp.json()
            elif method == "POST":
                async with session.post(url, json=json) as resp:
                    return await resp.json()
            elif method == "PUT":
                async with session.put(url, json=json) as resp:
                    return await resp.json()
            elif method == "DELETE":
                async with session.delete(url) as resp:
                    return await resp.json()
    
    # ============ Devices API ============
    
    async def get_devices(self, device_type: str = None) -> List[Dict]:
        """Получить список устройств"""
        url = f"{self.devices_url}/api/devices"
        if device_type:
            url += f"?type={device_type}"
        result = await self._request(url)
        return result.get("devices", []) if result.get("success") else []
    
    async def get_device(self, device_id: int) -> Optional[Dict]:
        """Получить устройство по ID"""
        result = await self._request(f"{self.devices_url}/api/devices/{device_id}")
        return result.get("device") if result.get("success") else None
    
    async def get_device_stats(self) -> Dict:
        """Получить статистику устройств"""
        result = await self._request(f"{self.devices_url}/api/devices/stats")
        return result.get("stats", {}) if result.get("success") else {}

    async def sync_devices(self) -> Dict:
        """Синхронизировать устройства с Zabbix"""
        result = await self._request(f"{self.devices_url}/api/devices/sync", "POST")
        return result
    
    async def health_check(self) -> Dict:
        """Проверить состояние системы"""
        result = await self._request(f"{self.devices_url}/api/health")
        return result
    
    # ============ Zabbix API ============
    
    async def zabbix_auth(self) -> bool:
        """Аутентификация в Zabbix"""
        payload = {
            "jsonrpc": "2.0",
            "method": "user.login",
            "params": {"username": ZABBIX_USER, "password": ZABBIX_PASSWORD},
            "id": self.request_id
        }
        self.request_id += 1
        try:
            result = await self._request(self.zabbix_url, "POST", payload)
            if result.get("result"):
                self.zabbix_token = result["result"]
                return True
        except Exception:
            pass
        return False
    
    async def zabbix_request(self, method: str, params: dict) -> Any:
        """Выполнить запрос к Zabbix API"""
        if not self.zabbix_token:
            await self.zabbix_auth()
        
        payload = {
            "jsonrpc": "2.0",
            "method": method,
            "params": params,
            "auth": self.zabbix_token,
            "id": self.request_id
        }
        self.request_id += 1
        result = await self._request(self.zabbix_url, "POST", payload)
        return result.get("result")
    
    async def get_zabbix_problems(self) -> List[Dict]:
        """Получить активные проблемы из Zabbix"""
        problems = await self.zabbix_request("problem.get", {
            "output": ["eventid", "name", "severity", "clock"],
            "selectHosts": ["host", "name"],
            "recent": True,
            "sortfield": "eventid",
            "sortorder": "DESC",
            "limit": 20
        })
        return problems or []
    
    async def get_zabbix_hosts(self) -> List[Dict]:
        """Получить хосты из Zabbix"""
        hosts = await self.zabbix_request("host.get", {
            "output": ["hostid", "host", "name", "status"],
            "selectInterfaces": ["ip"],
            "selectGroups": ["name"]
        })
        return hosts or []


# Singleton instance
api_client = APIClient()