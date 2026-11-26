package com.example.stock_inventory_app.ui.dashboard

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.stock_inventory_app.data.model.SaleRecord
import com.example.stock_inventory_app.ui.theme.ProfitGreen
import com.example.stock_inventory_app.ui.theme.TealPrimary
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun SalesAndProfitChart(
    salesRecords: List<SaleRecord>,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "Time-wise Performance",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Text(
                        text = "Sales Revenue vs Profit Margins",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                Row(verticalAlignment = Alignment.CenterVertically) {
                    LegendItem(color = TealPrimary, label = "Sales")
                    Spacer(modifier = Modifier.width(12.dp))
                    LegendItem(color = ProfitGreen, label = "Profit")
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            if (salesRecords.isEmpty()) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(180.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "No sales data available for this time range",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            } else {
                // Group sales by day/date for bar chart rendering
                val dateFormat = SimpleDateFormat("dd MMM", Locale.getDefault())
                val groupedSales = salesRecords
                    .groupBy { dateFormat.format(Date(it.timestamp)) }
                    .mapValues { entry ->
                        val totalRev = entry.value.sumOf { it.totalRevenue }
                        val totalProf = entry.value.sumOf { it.netProfit }
                        Pair(totalRev, totalProf)
                    }

                val labels = groupedSales.keys.toList().takeLast(6)
                val maxRevenue = (groupedSales.values.maxOfOrNull { it.first } ?: 1.0).coerceAtLeast(100.0)

                Canvas(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(180.dp)
                ) {
                    val canvasWidth = size.width
                    val canvasHeight = size.height
                    val bottomPadding = 30.dp.toPx()
                    val chartHeight = canvasHeight - bottomPadding
                    val stepX = canvasWidth / (labels.size.coerceAtLeast(1))

                    val barWidth = 22.dp.toPx()

                    labels.forEachIndexed { index, dateLabel ->
                        val (revenue, profit) = groupedSales[dateLabel] ?: Pair(0.0, 0.0)
                        val centerX = (index * stepX) + (stepX / 2)

                        // Draw Sales Bar
                        val salesBarHeight = ((revenue / maxRevenue) * chartHeight).toFloat()
                        drawRoundRect(
                            color = TealPrimary.copy(alpha = 0.85f),
                            topLeft = Offset(centerX - (barWidth / 2), chartHeight - salesBarHeight),
                            size = Size(barWidth, salesBarHeight),
                            cornerRadius = CornerRadius(6.dp.toPx(), 6.dp.toPx())
                        )

                        // Draw Profit Overlay Line/Bar
                        val profitBarHeight = ((profit / maxRevenue) * chartHeight).toFloat()
                        drawRoundRect(
                            color = ProfitGreen,
                            topLeft = Offset(centerX - (barWidth / 4), chartHeight - profitBarHeight),
                            size = Size(barWidth / 2, profitBarHeight),
                            cornerRadius = CornerRadius(4.dp.toPx(), 4.dp.toPx())
                        )
                    }

                    // Baseline
                    drawLine(
                        color = Color.LightGray.copy(alpha = 0.5f),
                        start = Offset(0f, chartHeight),
                        end = Offset(canvasWidth, chartHeight),
                        strokeWidth = 2.dp.toPx()
                    )
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceAround
                ) {
                    labels.forEach { label ->
                        Text(
                            text = label,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Medium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun LegendItem(color: Color, label: String) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(
            modifier = Modifier
                .size(10.dp)
                .background(color, CircleShape)
        )
        Spacer(modifier = Modifier.width(4.dp))
        Text(
            text = label,
            fontSize = 12.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}
