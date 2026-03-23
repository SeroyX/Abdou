class Crystal {
    constructor(x, y, ctx) {
        this.ctx = ctx;
        this.x = x;
        this.y = y;
        this.life = 1;
        this.size = Math.random() * 8 + 4;
        this.angle = Math.random() * Math.PI * 2;
        this.spin = (Math.random() - 0.5) * 0.1;
        this.vertices = [];
        const numVertices = Math.floor(Math.random() * 3) + 3;
        for (let i = 0; i < numVertices; i++) {
            const angle = (i / numVertices) * Math.PI * 2;
            const radius = Math.random() * this.size + this.size / 2;
            this.vertices.push({
                x: Math.cos(angle) * radius,
                y: Math.sin(angle) * radius,
            });
        }
        
        this.colorStr = this.getThemeAccentColor();
    }

    getThemeAccentColor() {
        // Fallback to a purple if not found
        let hex = '#b478ff';
        try {
            const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim();
            if (accent) hex = accent;
        } catch (e) {}

        // Convert hex to rgb
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        if (result) {
            return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
        }
        return '180, 120, 255';
    }

    update() {
        this.life -= 0.01;
        this.angle += this.spin;
    }

    draw() {
        const ctx = this.ctx;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.beginPath();
        if (this.vertices.length > 0) {
            ctx.moveTo(this.vertices[0].x, this.vertices[0].y);
            for (let i = 1; i < this.vertices.length; i++) {
                ctx.lineTo(this.vertices[i].x, this.vertices[i].y);
            }
        }
        ctx.closePath();
        
        ctx.strokeStyle = `rgba(${this.colorStr}, ${this.life * 0.8})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        
        ctx.fillStyle = `rgba(${this.colorStr}, ${this.life * 0.1})`;
        ctx.fill();
        ctx.restore();
    }
}

function initCrystalTrail() {
    const canvas = document.createElement('canvas');
    canvas.id = 'crystal-trail-canvas';
    
    // Style the canvas to act as a fixed background without blocking interactions
    Object.assign(canvas.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: '-1',
        display: 'block'
    });
    
    document.body.prepend(canvas);

    const ctx = canvas.getContext("2d", { alpha: true });
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    
    let crystals = [];
    const maxCrystals = 500;
    let animationFrameId;

    let lastMousePos = { x: width / 2, y: height / 2 };

    const handleMouseMove = (event) => {
        const currentMousePos = { x: event.clientX, y: event.clientY };
        const speed = Math.hypot(
            currentMousePos.x - lastMousePos.x,
            currentMousePos.y - lastMousePos.y
        );
        const crystalsToSpawn = Math.min(Math.floor(speed / 5), 5);

        for (let i = 0; i < crystalsToSpawn; i++) {
            if (crystals.length < maxCrystals) {
                crystals.push(new Crystal(event.clientX, event.clientY, ctx));
            }
        }
        lastMousePos = currentMousePos;
    };

    const handleResize = () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("resize", handleResize);

    const animate = () => {
        ctx.clearRect(0, 0, width, height);

        crystals = crystals.filter((c) => c.life > 0);
        for (const crystal of crystals) {
            crystal.update();
            crystal.draw();
        }

        animationFrameId = requestAnimationFrame(animate);
    };

    animate();
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCrystalTrail);
} else {
    initCrystalTrail();
}
