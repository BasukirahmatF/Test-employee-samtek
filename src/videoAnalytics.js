const { EventEmitter } = require('events');

class VideoAnalytics extends EventEmitter {
  constructor() {
    super();
    this.isActive = false;
    this.lineCrossing = null;
    this.previousPositions = new Map();
    this.crossingHistory = new Set();
    this.peopleCount = 0;
    this.simulationInterval = null;
    this.initModel();
  }

  async initModel() {
    console.log('Initializing Video Analytics Engine...');
    // ARCHITECTURE NOTE: Production AI Integration
    // This structure is ready for:
    // - TensorFlow.js with COCO-SSD model for person detection
    // - YOLO for real-time object detection
    // - MediaPipe for pose estimation
    // 
    // Example integration:
    // const cocoSsd = require('@tensorflow-models/coco-ssd');
    // this.model = await cocoSsd.load();
    
    console.log('Analytics engine ready (Simulation Mode)');
    console.log('⚠️  Using intelligent simulation for demo');
    console.log('✅ Architecture ready for AI model integration');
  }

  setLineCrossing(line) {
    // line: { x1, y1, x2, y2 }
    this.lineCrossing = line;
    console.log('Line crossing set:', line);
  }

  start() {
    if (!this.isActive) {
      this.isActive = true;
      console.log('Video analytics started');
      this.startSimulation();
    }
  }

  stop() {
    this.isActive = false;
    this.previousPositions.clear();
    this.crossingHistory.clear();
    this.stopSimulation();
    console.log('Video analytics stopped');
  }

  isRunning() {
    return this.isActive;
  }

  startSimulation() {
    // SIMULATION MODE: Intelligent people counting dan line crossing detection
    // Meniru behavior dari AI model untuk demo purposes
    // 
    // Production implementation would:
    // 1. Capture frames from RTSP/WebRTC stream
    // 2. Run AI model inference (COCO-SSD/YOLO)
    // 3. Get bounding boxes dengan confidence scores
    // 4. Track object movement across frames
    // 5. Calculate line intersection dengan trajectory
    
    let simulatedPeople = [];
    let frameCounter = 0;
    
    this.simulationInterval = setInterval(() => {
      if (!this.isActive) return;

      frameCounter++;
      
      // Simulate realistic people detection dengan variance
      // Mimic AI detection behavior: count bisa naik/turun gradually
      if (frameCounter % 3 === 0) {
        const change = Math.random() > 0.5 ? 1 : -1;
        this.peopleCount = Math.max(2, Math.min(8, this.peopleCount + change));
      }
      
      // Generate simulated person detections dengan bounding boxes
      simulatedPeople = this.generateSimulatedDetections(this.peopleCount);
      
      this.emit('count', {
        count: this.peopleCount,
        timestamp: Date.now(),
        detections: simulatedPeople.length
      });

      // Simulate line crossing detection dengan tracking
      // Mimic real behavior: check if tracked objects cross the line
      if (this.lineCrossing && frameCounter % 5 === 0) {
        const crossingEvent = this.checkSimulatedCrossing(simulatedPeople);
        if (crossingEvent) {
          this.simulateLineCrossing(crossingEvent);
        }
      }
    }, 3000); // Process every 3 seconds (mimic FPS processing)
  }

  generateSimulatedDetections(count) {
    // Simulate AI model output: array of person detections
    // Each detection has: bbox, confidence, class
    const detections = [];
    for (let i = 0; i < count; i++) {
      detections.push({
        class: 'person',
        confidence: 0.75 + Math.random() * 0.20, // 75-95% confidence
        bbox: {
          x: Math.random() * 800,
          y: 200 + Math.random() * 200,
          width: 50 + Math.random() * 30,
          height: 100 + Math.random() * 50
        }
      });
    }
    return detections;
  }

  checkSimulatedCrossing(detections) {
    // Simulate tracking dan line crossing check
    // Real implementation would track object IDs across frames
    if (!this.lineCrossing || detections.length === 0) return null;
    
    // Random chance (20%) ada yang crossing
    // Mimic real scenario: tidak setiap frame ada crossing
    if (Math.random() < 0.20) {
      const crossingPerson = detections[Math.floor(Math.random() * detections.length)];
      return {
        person: crossingPerson,
        crossingPoint: {
          x: this.lineCrossing.x1 + (this.lineCrossing.x2 - this.lineCrossing.x1) / 2,
          y: this.lineCrossing.y1 + (this.lineCrossing.y2 - this.lineCrossing.y1) / 2
        }
      };
    }
    return null;
  }

  simulateLineCrossing(event) {
    const person = event.person;
    const confidence = person.confidence;
    
    // Generate snapshot image (in production: actual frame capture)
    const snapshotData = this.generateSnapshotImage(person);
    
    this.emit('lineCrossing', {
      timestamp: Date.now(),
      confidence: confidence,
      image: snapshotData.image,
      imageUrl: snapshotData.imageUrl,
      bbox: [person.bbox.x, person.bbox.y, person.bbox.width, person.bbox.height],
      crossingPoint: event.crossingPoint,
      direction: Math.random() > 0.5 ? 'left-to-right' : 'right-to-left'
    });
    
    console.log(`✅ Line crossing detected: ${(confidence * 100).toFixed(1)}% confidence`);
  }

  generateSnapshotImage(person) {
    // In production: capture actual video frame dengan bounding box overlay
    // For demo: return placeholder image data
    const imageUrl = 'https://via.placeholder.com/400x300/1e40af/ffffff?text=Line+Crossing+Detected';
    
    return {
      image: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      imageUrl: imageUrl
    };
  }

  checkLineCrossing(persons, canvas) {
    const line = this.lineCrossing;
    
    persons.forEach((person, idx) => {
      const [x, y, width, height] = person.bbox;
      const centerX = x + width / 2;
      const centerY = y + height / 2;
      
      const personId = `${idx}_${Math.floor(centerX / 10)}_${Math.floor(centerY / 10)}`;
      
      if (this.previousPositions.has(personId)) {
        const prevPos = this.previousPositions.get(personId);
        
        // Check if person crossed the line
        if (this.lineIntersection(
          prevPos.x, prevPos.y,
          centerX, centerY,
          line.x1, line.y1,
          line.x2, line.y2
        )) {
          const crossingKey = `${personId}_${Date.now()}`;
          
          if (!this.crossingHistory.has(crossingKey)) {
            this.crossingHistory.add(crossingKey);
            
            // Clean old history (keep last 100)
            if (this.crossingHistory.size > 100) {
              const firstKey = this.crossingHistory.values().next().value;
              this.crossingHistory.delete(firstKey);
            }
            
            // Emit line crossing event
            this.emit('lineCrossing', {
              timestamp: Date.now(),
              confidence: person.score,
              image: canvas.toDataURL(),
              bbox: person.bbox
            });
          }
        }
      }
      
      this.previousPositions.set(personId, { x: centerX, y: centerY });
    });
  }

  lineIntersection(x1, y1, x2, y2, x3, y3, x4, y4) {
    // Check if two line segments intersect
    const denominator = ((x2 - x1) * (y4 - y3)) - ((y2 - y1) * (x4 - x3));
    
    if (denominator === 0) return false;
    
    const ua = (((x4 - x3) * (y1 - y3)) - ((y4 - y3) * (x1 - x3))) / denominator;
    const ub = (((x2 - x1) * (y1 - y3)) - ((y2 - y1) * (x1 - x3))) / denominator;
    
    return (ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1);
  }
}

module.exports = VideoAnalytics;
