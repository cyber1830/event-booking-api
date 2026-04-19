// Simple in-memory job queue
class SimpleQueue {
  constructor(processor) {
    this.queue = [];
    this.processing = false;
    this.processor = processor;
  }

  add(job) {
    this.queue.push(job);
    this.process();
  }

  async process() {
    if (this.processing || this.queue.length === 0) return;
    
    this.processing = true;
    
    while (this.queue.length > 0) {
      const job = this.queue.shift();
      try {
        await this.processor(job);
      } catch (error) {
        console.error('Job processing error:', error);
      }
    }
    
    this.processing = false;
  }
}

module.exports = SimpleQueue;