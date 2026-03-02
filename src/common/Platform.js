/**
 * 平台基类
 * 所有社交媒体平台继承此类
 */

class Platform {
  constructor(name, config) {
    this.name = name;
    this.config = config;
    this.connected = false;
  }

  async connect() {
    throw new Error('connect() 必须由子类实现');
  }

  async publish(content) {
    throw new Error('publish() 必须由子类实现');
  }

  async login(credentials) {
    throw new Error('login() 必须由子类实现');
  }

  async getStatus() {
    return {
      name: this.name,
      connected: this.connected,
      config: this.config
    };
  }

  log(message) {
    console.log(`[${this.name}] ${message}`);
  }
}

module.exports = Platform;
